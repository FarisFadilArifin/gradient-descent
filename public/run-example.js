// Use the same interpreter entry point for the worker and the course regression tests.
export function createRunner(py) {
  py.runPython(`
import contextlib, io

class ChapterOutput(io.StringIO):
    def write(self, text):
        if self.tell() + len(text) > 16000:
            raise ValueError("Output exceeds 16,000 characters. Print fewer rows and try again.")
        return super().write(text)

def chapter_run(source, save_digit_model=False):
    output = ChapterOutput()
    namespace = {"__name__": "__main__"}
    with contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
        exec(compile(source, "chapter.py", "exec"), namespace)
    if save_digit_model:
        import numpy as np
        with open("learner.f32", "wb") as model:
            for name, shape in zip(("W","b","V","c"), ((784,32),(32,),(32,10),(10,))):
                a = np.asarray(namespace[name], dtype="<f4")
                if a.shape != shape or not np.isfinite(a).all():
                    raise ValueError(f"{name} needs finite values and shape {shape} for the drawing pad.")
                model.write(a.tobytes())
    return output.getvalue()
`)
  return py.globals.get('chapter_run')
}
