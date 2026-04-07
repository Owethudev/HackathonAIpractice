import React, { useState, useMemo } from "react"

export default function App() {
  const [text, setText] = useState("")
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  const [floatingLetters, setFloatingLetters] = useState(() => {
    const base = Array.from("WE LEARN STUDY")
    return base.map((ch) => {
      const left = Math.round(Math.random() * 84) + "%"
      const top = Math.round(Math.random() * 84) + "%"
      const fontSize = Math.round(28 + Math.random() * 56) + "px"
      const tx = Math.round(-40 + Math.random() * 80) + "px"
      const ty = Math.round(-30 + Math.random() * 60) + "px"
      const rot = Math.round(-12 + Math.random() * 24) + "deg"
      const opacity = (0.012 + Math.random() * 0.032).toFixed(3)
      return { ch, left, top, fontSize, tx, ty, rot, opacity }
    })
  })

  // Continuously nudge positions every few seconds for smooth movement
  React.useEffect(() => {
    const id = setInterval(() => {
      setFloatingLetters((prev) =>
        prev.map((f) => {
          const tx = Math.round(-30 + Math.random() * 60) + "px"
          const ty = Math.round(-24 + Math.random() * 48) + "px"
          const rot = Math.round(-10 + Math.random() * 20) + "deg"
          const opacity = (0.01 + Math.random() * 0.04).toFixed(3)
          return { ...f, tx, ty, rot, opacity }
        })
      )
    }, 3500 + Math.random() * 3000)
    return () => clearInterval(id)
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    const form = new FormData()
    if (file) form.append("file", file)
    if (text) form.append("text", text)

    try {
      const res = await fetch("http://localhost:8000/process", {
        method: "POST",
        body: form,
      })
      const data = await res.json()
      setResult(data.result)
    } catch (err) {
      setResult({ error: String(err) })
    } finally {
      setLoading(false)
    }
  }

  function playVoice(textToSpeak) {
    if (!window.speechSynthesis) return
    const ut = new SpeechSynthesisUtterance(textToSpeak)
    ut.rate = 1
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(ut)
  }

  return (
    <div className="page">
      <div className="floating" aria-hidden>
        {floatingLetters.map((f, i) => (
          <span
            key={i}
            className={`fl`}
            style={{
              left: f.left,
              top: f.top,
              fontSize: f.fontSize,
              opacity: f.opacity,
              transform: `translate3d(${f.tx}, ${f.ty}, 0) rotate(${f.rot})`,
            }}
          >
            {f.ch === " " ? "\u00A0" : f.ch}
          </span>
        ))}
      </div>
      <main className="card">
        <h1 className="brand">We Learn</h1>
        <form onSubmit={handleSubmit} className="form">
          <label className="label">Paste notes</label>
          <textarea
            placeholder="Paste lecture notes or key points here..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          <label className="label">Or upload PDF</label>
          <label className="fileLabel">
            <input
              className="fileInput"
              id="file"
              type="file"
              accept="application/pdf"
              onChange={(e) => setFile(e.target.files[0])}
            />
            <span className="fileBtn">Choose PDF</span>
            {file && <span className="fileName">{file.name}</span>}
          </label>

          <div className="actions">
            <button className="btn" type="submit" disabled={loading}>
              {loading ? "Processing…" : "Generate Study Materials"}
            </button>
          </div>
        </form>

        {result && (
          <section className="output">
            {result.error && <pre className="error">{result.error}</pre>}
            {result.summary && (
              <>
                <h2>Summary</h2>
                <p>{result.summary}</p>
              </>
            )}

            {result.long_summary && (
              <>
                <h3>Overview</h3>
                <p>{result.long_summary}</p>
              </>
            )}

            {result.quizzes && (
              <>
                <h3>Quiz</h3>
                <ol>
                  {result.quizzes.map((q, i) => (
                    <li key={i} className="qa">
                      <strong>{q.question}</strong>
                      <div className="answer">Answer: {q.answer}</div>
                    </li>
                  ))}
                </ol>
              </>
            )}

            {result.explanations && (
              <>
                <h3>Explanations</h3>
                {result.explanations.map((ex, i) => (
                  <div key={i} className="explain">
                    <strong>{ex.topic}</strong>
                    <p>{ex.explanation}</p>
                    <button
                      className="mini"
                      onClick={() => playVoice(ex.explanation)}
                    >
                      Play Explanation
                    </button>
                  </div>
                ))}
              </>
            )}

            {result.flashcards && (
              <>
                <h3>Flashcards</h3>
                <div className="cards">
                  {result.flashcards.map((f, i) => (
                    <div key={i} className="cardItem">
                      <div className="term">{f.term}</div>
                      <div className="def">{f.definition}</div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
        )}
      </main>
    </div>
  )
}
