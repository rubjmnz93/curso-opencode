---
description: Crea un commit con los cambios preparados siguiendo Conventional Commits
---

Crea un commit con los cambios actualmente preparados (`staged`), siguiendo Conventional Commits 1.0.0.

Indicaciones adicionales del usuario: $ARGUMENTS

Estado del repositorio:
!`git status --short`

Cambios preparados:
!`git diff --cached --stat && git diff --cached --no-ext-diff`

Instrucciones:
- Si no hay cambios preparados, no ejecutes `git add` ni `git commit`; indica al usuario que debe preparar los cambios primero.
- No modifiques el índice, no hagas push y no incluyas archivos no preparados.
- Usa el formato `<tipo>[ámbito opcional][! opcional]: <descripción>`.
- Escoge el tipo más apropiado entre `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore` y `revert`.
- Añade un ámbito entre paréntesis solo si ayuda a identificar la parte afectada.
- Redacta una descripción breve, clara y en imperativo. No la termines con punto.
- Si el cambio rompe compatibilidad, añade `!` tras el tipo o ámbito y un pie `BREAKING CHANGE: <explicación>`.
- Añade cuerpo o pies únicamente cuando aporten información necesaria; no agregues atribuciones ni coautorías.
- Ejecuta `git diff --cached --check` antes de confirmar y corrige o consulta cualquier problema que impida el commit.
- Antes de hacer commit, muestra el mensaje al usuario y preguntale si le parece bien o no. En caso de que no, prepara otro mensaje y se lo vuelves a proponer, hasta que le parezca un buen mensaje. Cuando te del OK, continua.
- Crea el commit con `git commit` conservando el formato del mensaje. Después muestra su identificador y mensaje.
