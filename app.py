from __future__ import annotations
import os
import json
from typing import Optional

from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import PyPDF2
import openai

openai.api_key = os.getenv("OPENAI_API_KEY")

app = FastAPI()

app.add_middleware(
	CORSMiddleware,
	allow_origins=["*"],
	allow_credentials=True,
	allow_methods=["*"],
	allow_headers=["*"],
)

def extract_text_from_pdf(file_bytes: bytes) -> str:
	reader = PyPDF2.PdfReader(file_bytes)
	texts = []
	for page in reader.pages:
		try:
			texts.append(page.extract_text() or "")
	except Exception:
	    continue
    return "\n\n".join(texts)

def call_openai_system(prompt: str) -> dict:
	system = (
		"You are a helpful study assistant. Respond ONLY with valid JSON. "
		"Output keys: summary, long_summary, quizzes (array of {question,answer}), "
		"explanations (array of {topic,explanation}), flashcards (array of {term,definition}), voice (short explanation text)."
	)
	messages = [
		{"role": "system", "content": system},
		{"role": "user", "content": prompt},
	resp = openai.ChatCompletion.create(model="gpt-3.5-turbo", messages=messages, max_tokens=1200)
	text = resp.choices[0].message.content
	try:
		return json.loads(text)
	except Exception:
		# Try to recover JSON inside text
		try:
			start = text.find("{")
			end = text.rfind("}")
			return json.loads(text[start:end+1])
		except Exception:
			return {"error": "failed_to_parse_response", "raw": text}

class ProcessResponse(BaseModel):
	result: dict

@app.post("/process", response_model=ProcessResponse)
async def process_document(text: Optional[str] = Form(None), file: Optional[UploadFile] = File(None)):
	"""Accept pasted text (`text`) or a PDF file (`file`) and return study outputs."""
	if not text and not file:
		return {"result": {"error": "no_input_provided"}}

	content = ""
	if file:
		body = await file.read()
		try:
			# PyPDF2 PdfReader accepts a file-like object; we pass bytes via BytesIO
			import io

			reader = PyPDF2.PdfReader(io.BytesIO(body))
			texts = []
			for page in reader.pages:
				try:
					texts.append(page.extract_text() or "")
				except Exception:
					continue
			content = "\n\n".join(texts)
		except Exception:
			content = body.decode(errors="ignore")
	else:
		content = text

	prompt = (
	"Here are the student notes or extracted PDF text:\n\n" + content + "\n\n"
	"Please produce a concise `summary` (3-4 sentences), a `long_summary` (detailed overview), "
	"`quizzes` (3-6 multiple-choice or short answer Q&A pairs), `explanations` (list of difficult topics with clear step-by-step explanations), "
		"`flashcards` (10 or fewer term/definition pairs), and `voice` (a short friendly spoken explanation the tutor can read aloud). "
		"Return ONLY valid JSON with those keys."
	)

	# If no API key is present, return a canned sample response so the app can be demoed offline.
	if not openai.api_key:
		sample = {
			"summary": "This is a short sample summary of the provided notes.",
			"long_summary": "A longer sample overview that explains the main ideas in more detail, useful for review.",
			"quizzes": [
				{"question": "What is the main idea?", "answer": "The main idea is to practice active recall."},
				{"question": "Name one study technique.", "answer": "Spaced repetition."},
			],
			"explanations": [
				{"topic": "Active recall", "explanation": "Active recall means trying to retrieve information from memory rather than re-reading notes. Practice with flashcards or self-quizzing."},
			],
			"flashcards": [
				{"term": "Spaced repetition", "definition": "Reviewing information at increasing intervals to improve retention."},
				{"term": "Active recall", "definition": "Actively trying to remember information without cues."},
			],
			"voice": "Here is a friendly summary you can listen to aloud to reinforce learning."
		}
		return {"result": sample}

	out = call_openai_system(prompt)
	return {"result": out}


if __name__ == "__main__":
	import uvicorn

	uvicorn.run(app, host="0.0.0.0", port=8000)
