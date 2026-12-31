# Developing Gradient Descent

[Course overview](../README.md) · [Teaching a chapter](../TEACHING.md) · [Reproducing experiments](experiments.md)

## Run a local copy

Use Node.js 24. From the repository root, run `npm ci`, then `npm run dev`. Open the URL Vite prints. Append a hash such as `#transformers` to go straight to a lesson. Progress lives in your browser on that origin, so a local copy starts separately from the public site.

For a production check, run `npm run build` followed by `npm run preview`. Serve the complete `dist/` directory at the site root over HTTP. The browser loads Python in a worker on the first run. The host must serve `.mjs` files as JavaScript and `.wasm` files as `application/wasm`. See [the Vite plugin](../vite.config.ts) and [Vercel configuration](../vercel.json).

## Find the right file

| To change… | Start with… |
| --- | --- |
| Routes, progress, search, and the home page | [App](../src/App.tsx), [Paths](../src/Paths.tsx), [Showcase](../src/Showcase.tsx), [reading position](../src/readingPlace.ts) |
| Course order, prerequisites, and projects | [Module definitions](../src/path.ts), [reading order](../src/readingOrder.ts), [study guide](../src/Guide.tsx), [notebook generator](../src/notebooks.ts) |
| A chapter’s guided example and practice | [Chapter reader](../src/ChapterReader.tsx), [lesson story](../src/LessonStory.tsx), [model guide](../src/ModelGuide.tsx), [navigation](../src/ChapterNavigation.tsx) |
| The first classification lab | [First lab](../src/FirstLab.tsx), [training math](../src/moonModel.ts) |
| An interactive scene or its controls | [3D stage](../src/SpatialStage.tsx), [walkthrough controls](../src/GuideControls.tsx), [visual lessons](../src/VisualLessons.tsx) |
| Code stepping and Python execution | [Walkthrough registry](../src/codeWalks.ts), [line viewer](../src/CodeWalkthrough.tsx), [editor](../src/PythonExample.tsx), [worker](../public/chapter-python.js) |
| The NumPy course | [Lesson order](../src/numpyPathInfo.ts), [lessons and notebook](../src/numpyLessons.ts), [figures](../src/NumpyFigures.tsx), [reader](../src/NumpyPath.tsx) |
| The digit recognizer | [Image preparation](../src/digitDataLessons.ts), [classifier math](../src/digitMathLessons.ts), [project](../src/digitProjectLessons.ts), [checks](../src/digitChecks.ts), [drawing pad](../src/DigitPad.tsx) |
| Model guides and case studies | [Architecture catalog](../src/architectures.ts), [architecture reader](../src/ArchitectureReader.tsx), [case catalog](../src/caseCatalog.ts) |
| The Field logo | [Shared SVG](../public/gradient-descent.svg). Keep the `field` group for the header and run `node scripts/render-icons.mjs` to refresh the browser and home-screen icons. |

## Change a lesson

1. Start with a specific prediction a reader can make. Follow the [teaching guide](../TEACHING.md) to carry one example through the diagram, calculation, and a new case.
2. Check the initial state and change one input. Confirm that labels, intermediate values, output, and explanation still agree. Test a plausible wrong answer and the feedback it receives.
3. Open the chapter on a narrow screen. Try **All sections**, revisit a step from **Recap**, and return through **My study**. Verify that opening a section leaves its control in place.
4. Check keyboard controls and reduced motion. A scene should be usable without waiting for an animation. Where supported, use Home to reset the camera and Shift with the arrow keys to change the viewing angle.

### What counts as progress?

The opening guess, replay links, and practice prompts can be repeated freely. A chapter pass combines a correct knowledge check and a case review. Learners compare their own reasoning with a worked answer. An optional model guide has its own progress. The NumPy path awards credit when the Python exercise passes its checks.

### Refresh generated files

Run only the generators affected by your change and inspect the resulting diff. Several commands rewrite tracked files.

| Change | Command | Result |
| --- | --- | --- |
| Six-line Python walkthrough | `node scripts/record-code-walks.mjs` | Updates [recorded intermediate values](../src/walkValues.json) so readers can step through code before Python loads. |
| Browser research program | `npm run studies` | Replays the programs and updates [stored measurements](../src/studyRuns.json). |
| Project or PyTorch notebook | `npm run notebooks` | Creates **missing** notebooks under [materials](../materials/). The [export script](../scripts/export-notebooks.mjs) preserves existing copies. Generate in a clean working copy when comparing revisions. |
| NumPy reference model | `node scripts/build-digit-example.mjs` | Runs Python with NumPy and writes [the example weights](../public/digits/example.f32). See the [dataset notes](../public/digits/README.md). |

The NumPy path builds its downloadable notebook in the browser. It has a separate generator from the project notebooks. [The NumPy tests](../tests/numpyPath.test.mjs) run all worked answers, check incomplete programs, and assemble a recognizer from the earlier exercises.

## Verify a change

```sh
npm test
npm run test:layout
npm run test:routes
```

The last two commands build the site and use Playwright with Chromium or Chrome. If you need a browser, run `npx playwright install chromium`. Run the suites one at a time on smaller machines. For a focused check, use `node --test tests/numpyPath.test.mjs` or `node --test tests/trained.test.mjs`.

The production project on Vercel uses Node 24 and Vite. A push to `main` triggers a production deployment. [The build command](../vercel.json) runs `npm test` before `npm run build`. Browser suites run separately.

## Review notes

- [Opening scenes](../OPENING_SCENE_REVIEW.md), [practice scenes](../PRACTICE_SCENE_REVIEW.md), [architecture scenes](../ARCHITECTURE_SCENE_REVIEW.md), and [animation checks](../ANIMATION_AUDIT.md)
- [Course scope](../COURSE_AUDIT.md), [readability](../READABILITY_AUDIT.md), [learning review](../LEARNING_REVIEW.md), and [chapter exercises](../CHAPTER_CHECKS.md)

These reviews describe the course at the time each was written. Use the [reading order](../src/readingOrder.ts) for the current list of chapters.
