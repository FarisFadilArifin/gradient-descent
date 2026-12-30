"""Small generative and contrastive models on Fruits-360 RGB photographs.

Data credit: Mihai Oltean (CC BY-SA 4.0). See vision_data.md.
CLIP uses authored class descriptions rather than per-image human captions.
"""
import torch
from torch import nn
from torch.nn import functional as F
from vision_lab import photos

X, Y, T, L, classes = photos()
SIZE = X[0].numel()
TEXT = [
    ["a photograph of an apple", "the fruit of an apple tree", "an apple on a white background"],
    ["a photograph of a cherry", "the fruit of a cherry tree", "a cherry on a white background"],
    ["a photograph of a tomato", "the fruit of a tomato plant", "a tomato on a white background"],
]
vocab = sorted({word for choices in TEXT for s in choices for word in s.split()})
sentences = torch.tensor([[[s.split().count(w) for w in vocab] for s in choices]
                          for choices in TEXT], dtype=torch.float32)
# One pair per class, balanced without replacement within each evaluation set.
indices = torch.stack([(L==i).nonzero().flatten() for i in range(3)]).T


def image(x):
    return (x.reshape(3,16,16).permute(1,2,0).clamp(0,1)*255).round().int().flatten().tolist()


def info(k):
    objective = dict(vae="Reconstruction sum plus 0.1 × KL per image",
                     gan="Real plus fake discriminator loss",
                     diffusion="Mean squared noise prediction error",
                     simclr="Contrastive loss in groups of 32 pairs",
                     clip="Symmetric retrieval loss across three class prompts")[k]
    method = ("Two Adam optimizers at 0.001, one update each per batch. Test loss pairs held-out real images with new generated samples." if k=="gan"
              else "Adam at 0.002. Each batch samples one caption per class from three authored descriptions." if k=="clip"
              else "Adam at 0.002.")
    return dict(dataset="Fruits-360", source="https://github.com/fruits-360/fruits-360-3-body-problem",
                split="RGB photos of apples, cherries and tomatoes, resized to 16 × 16. The test split holds out entire varieties. Different views of one variety stay together.",
                unit="photos", train=len(X), heldOut=len(T), objective=objective,
                training=method+" 12 epochs with 32 images per batch.",
                samples=[dict(label=classes[i],pixels=image(T[j])) for i,j in enumerate(indices[0])],
                files=["vision_lab.py","vision_data.npz","vision_data.md"])


def augment(x):
    # Independent crops with a two-pixel border, flips and sensor noise.
    n=len(x)
    grid=F.pad(x,(2,2,2,2),mode="replicate").unfold(2,16,1).unfold(3,16,1)
    crop=grid[torch.arange(n),:,torch.randint(5,(n,)),torch.randint(5,(n,))]
    crop=torch.where(torch.rand(n,1,1,1)<.5,crop,crop.flip(-1))
    return (crop+.035*torch.randn_like(x)).clamp(0,1)


def encoder():
    return nn.Sequential(nn.Conv2d(3,12,3,padding=1),nn.ReLU(),nn.AvgPool2d(2),
                         nn.Conv2d(12,16,3,padding=1),nn.ReLU(),nn.AvgPool2d(2),
                         nn.Flatten(),nn.Linear(256,32),nn.ReLU(),nn.Linear(32,16))


class Photo(nn.Module):
    def __init__(self, kind):
        super().__init__()
        self.kind=kind
        if kind=="vae":
            self.encode=nn.Sequential(nn.Linear(SIZE,64),nn.ReLU(),nn.Linear(64,16))
            self.decode=nn.Sequential(nn.Linear(8,64),nn.ReLU(),nn.Linear(64,SIZE),nn.Sigmoid())
        if kind=="gan":
            self.gen=nn.Sequential(nn.Linear(16,64),nn.ReLU(),nn.Linear(64,SIZE),nn.Sigmoid())
            self.disc=nn.Sequential(nn.Linear(SIZE,64),nn.LeakyReLU(.2),nn.Linear(64,1))
        if kind=="diffusion":
            self.denoise=nn.Sequential(nn.Conv2d(4,16,3,padding=1),nn.SiLU(),
                                       nn.Conv2d(16,16,3,padding=1),nn.SiLU(),
                                       nn.Conv2d(16,3,3,padding=1))
        if kind in ("simclr","clip"):
            self.encode=encoder()
        if kind=="clip":
            self.text=nn.Linear(len(vocab),16,bias=False)

    def loss(self,x,y,training=False):
        z=x.flatten(1)
        n=len(x)
        if self.kind=="vae":
            mu,lv=self.encode(z).chunk(2,1)
            decoded=self.decode(mu+(lv/2).exp()*torch.randn_like(mu))
            return ((decoded-z)**2).sum(1).mean()+.05*(mu**2+lv.exp()-1-lv).sum(1).mean()
        if self.kind=="gan":
            fake=self.gen(torch.randn(n,16)).detach()
            return F.softplus(-self.disc(z)).mean()+F.softplus(self.disc(fake)).mean()
        if self.kind=="diffusion":
            a=.1+.85*torch.rand(n,1,1,1)
            eps=torch.randn_like(x)
            return F.mse_loss(self.predict(a*x+(1-a*a).sqrt()*eps,a),eps)
        if self.kind=="simclr":
            both=F.normalize(self.encode(torch.cat([augment(x),augment(x)])))
            scores=both@both.T/.15
            return F.cross_entropy(scores.fill_diagonal_(-torch.inf),(torch.arange(2*n)+n)%(2*n))
        choices=torch.randint(3,(3,)) if training else torch.zeros(3,dtype=torch.long)
        scores=self.retrieval(x,sentences[torch.arange(3),choices])
        # Supervise both directions with all same-class images as positives.
        targets=F.one_hot(y,3).float().T
        valid=targets.sum(1)>0
        reverse=-(scores.T.log_softmax(1)*targets).sum(1)[valid]/targets.sum(1)[valid]
        return (F.cross_entropy(scores,y)+reverse.mean())/2

    def predict(self,x,a):
        return self.denoise(torch.cat([x,a.expand(len(x),1,16,16)],1))

    def retrieval(self,x,captions):
        return 10*F.normalize(self.encode(x))@F.normalize(self.text(captions)).T


def probe(m):
    z=T.flatten(1)
    def points(settings,f):
        return [[v, *[x.detach().item() for x in f(v)]] for v in settings]
    if m.kind=="vae":
        mu=m.encode(z).chunk(2,1)[0].detach().requires_grad_()
        def compare(g):
            loss=((m.decode(g*mu)-z)**2).sum()
            return [torch.autograd.grad(loss+b*mu.square().sum(),mu,retain_graph=True)[0].abs().mean()
                    for b in (0,.05)]
        return dict(rows=points([0,.1,.25,.5,1,2],compare),
                    outputs=[image(v) for v in m.decode(mu[indices[0]])])
    if m.kind=="gan":
        fake=m.gen(torch.randn(len(T),16))
        s=m.disc(fake)
        def compare(b):
            return [torch.autograd.grad(loss.sum(),fake,retain_graph=True)[0].norm(dim=1).mean()
                    for loss in (-F.softplus(s+b), F.softplus(-s-b))]
        return dict(rows=points([-6,-3,0,3,6],compare),outputs=[image(v) for v in fake[:3]])
    if m.kind=="diffusion":
        noise=torch.randn_like(T)
        def recover(a):
            sigma=(1-a*a)**.5
            noisy=a*T+sigma*noise
            eps=m.predict(noisy,torch.tensor(a))
            velocity=a*noise-sigma*T+(eps-noise)
            return (noisy-sigma*eps)/a, a*noisy-sigma*velocity
        levels=[.1,.2,.4,.6,.8,.95]
        return dict(rows=points(levels,lambda a:[(v-T).abs().mean() for v in recover(a)]),
                    restored=[[image(v) for v in recover(a)[0][indices[0]]] for a in levels])
    if m.kind=="simclr":
        a,b=augment(T),augment(T)
        left,right=[F.normalize(m.encode(v)) for v in (a,b)]
        positive=(left*right).sum(1)
        scores=left@right.T
        scores.fill_diagonal_(-torch.inf)
        easy=scores.topk(31,largest=False).values[:,1:]
        def compare(t):
            def grad(last):
                logits=torch.cat([positive[:,None],easy,last[:,None]],1)
                return ((1-(logits/t).softmax(1)[:,0])/t).mean()
            return grad(scores.topk(32,largest=False).values[:,-1]),grad(scores.max(1).values)
        return dict(rows=points([.03,.05,.1,.2,.5,1],compare),
                    outputs=[image(v) for v in b[indices[0]]])
    scores=m.retrieval(T,sentences[:,0])
    def compare(b):
        table=scores[indices].clone()
        table[:,1,0]+=b
        return [-table.log_softmax(axis)[:,0,0].mean() for axis in (2,1)]
    return dict(rows=points([0,2,4,6,8,10,12],compare),
                predictions=[TEXT[int(c)][0] for c in scores[indices[0]].argmax(1)])


def run(k, seed, saved=None):
    torch.manual_seed(seed)
    m=Photo(k)
    def measure(x,y):
        with torch.random.fork_rng(),torch.no_grad():
            torch.manual_seed(120)
            return torch.stack([m.loss(x[j],y[j]) for j in torch.arange(len(x)).split(32)]).mean().item()
    before=measure(X,Y)
    if saved is None:
        if k=="gan":
            opt=torch.optim.Adam(m.disc.parameters(),lr=.001)
            gen=torch.optim.Adam(m.gen.parameters(),lr=.001)
        else:
            opt=torch.optim.Adam(m.parameters(),lr=.002)
        for _ in range(12):
            for j in torch.randperm(len(X)).split(32):
                opt.zero_grad()
                m.loss(X[j],Y[j],True).backward()
                opt.step()
                if k=="gan":
                    gen.zero_grad()
                    F.softplus(-m.disc(m.gen(torch.randn(len(j),16)))).mean().backward()
                    gen.step()
    else:
        m.load_state_dict(saved)
    m.eval()
    torch.manual_seed(500)
    return dict(seed=seed,params=sum(p.numel() for p in m.parameters()),before=before,
                after=measure(X,Y),test=measure(T,L),**probe(m)),m.state_dict()

