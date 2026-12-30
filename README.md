# Sticky New Thread

Fixes two things about bb's sidebar "New thread in <machine>" button:

- It keeps the last picked project instead of resetting to "No project".
- The machine you clicked stays selected when you then pick another project.
  This lasts for the current window; each project's saved machine is kept.

Reported to bb as [get-bb/bb#10697](https://github.com/get-bb/bb/issues/10697) (project) and
[get-bb/bb#10698](https://github.com/get-bb/bb/issues/10698) (machine). Once both are fixed
there, you no longer need this plugin.

It relies on bb internals (a storage key and the sidebar's markup), checked on bb 0.52.1.
If the markup changes, the button goes back to bb's own behavior. If the key changes,
only the machine stops sticking.

Install: clone this repository, then run `bb plugin install .` in its folder.
