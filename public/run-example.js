// Use the same interpreter entry point for the worker and the course regression tests.
export function createRunner(py) {
  py.runPython(`
import contextlib, io

class ChapterOutput(io.StringIO):
    def write(self, text):
        if self.tell() + len(text) > 16000:
            raise ValueError("Output exceeds 16,000 characters. Print fewer rows and try again.")
        return super().write(text)

def chapter_run(source):
    output = ChapterOutput()
    with contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
        exec(compile(source, "chapter.py", "exec"), {"__name__": "__main__"})
    return output.getvalue()
`)
  return py.globals.get('chapter_run')
}
