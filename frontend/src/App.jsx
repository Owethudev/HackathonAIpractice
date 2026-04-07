import React, { useState } from "react"

export default function App() {
  const [text, setText] = useState("")
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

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
      <main className="card">
        <h1 className="brand">StudyBuddy</h1>
        <form onSubmit={handleSubmit} className="form">
          <label className="label">Paste notes</label>
          <textarea
            placeholder="Paste lecture notes or key points here..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          <label className="label">Or upload PDF</label>
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files[0])}
          />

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
