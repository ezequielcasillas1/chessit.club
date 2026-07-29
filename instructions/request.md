# Chessit Club MVP

1. **Practice room** — Left learn sidebar, center playable board, coach chat near board; mobile drawer for lessons.
2. **Play slice** — chess.js legal moves + react-chessboard; play vs self; load lesson FEN when selected.
3. **Learn slice** — Curriculum sections (Start here, Chess language, First skills, Tactics gym, Practice); ~8–15 original lesson atoms as data.
4. **Coach slice** — Deterministic `POST /api/coach` over lesson bank + optional FEN/lessonId; no LLM required for v1.
5. **Ethics** — Teaching structure inspired by public beginner PDFs; original short copy only; no PDF downloads or long book passages.
6. **Lichess BFF** — Adapter + Facade in `src/features/lichess`; `GET /api/openings?fen=` (explorer if `LICHESS_API_TOKEN`, else cloud-eval); `GET /api/puzzles?kind=daily`.
7. **Practice enrichment** — Position insight under board; “Load on board” for Lichess daily puzzle; coach appends Lichess blurb on opening questions.
8. **Deferred** — Stockfish WASM hints; explorer without requiring user token; authenticated personalization.
