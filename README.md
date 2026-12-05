# AI-Powered Support Assistant with LLM Fine-Tuning

An AI-powered customer support application built using React, Express.js, Ollama, and a fine-tuned Qwen 2.5 1.5B language model.

## Project Overview

This project demonstrates how a locally running Large Language Model (LLM) can be fine-tuned for customer support tasks and integrated into a web application.

Users can interact with the Support Assistant through a chat interface to ask questions about order tracking, refunds, account management, Python, AI, and other topics.

## Key Features

- Interactive React-based chat interface
- Express.js backend API
- Locally hosted AI model using Ollama
- LoRA-based fine-tuning
- Custom customer support training dataset
- GGUF model conversion for local inference
- Streaming AI responses
- REST API integration

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Node.js, Express.js |
| AI Model | Qwen2.5-1.5B-Instruct |
| Fine-Tuning | LoRA, Unsloth, SFTTrainer |
| Model Runtime | Ollama |
| Dataset | JSON, JSONL |
| Model Format | GGUF (Q4_K_M) |
| Training Environment | Google Colab |

## Project Architecture

1. User enters a message in the React chat interface.
2. React sends the conversation to the Express backend.
3. Express communicates with the locally running Ollama API.
4. Ollama generates a response using the custom Qwen model.
5. The backend streams the response to the frontend.
6. React displays the generated response.

## Fine-Tuning Workflow

1. Created a customer support dataset containing 20 examples.
2. Converted the JSON dataset into JSONL format.
3. Loaded Qwen2.5-1.5B-Instruct using Unsloth in Google Colab.
4. Applied LoRA adapters for parameter-efficient fine-tuning.
5. Trained the model using SFTTrainer.
6. Exported the trained model into GGUF format.
7. Created a custom Ollama model using a Modelfile.
8. Integrated the model with the Express backend.

## Project Structure

```text
AI-Powered-Support-Assistant/
│
├── public/
├── server/
│   ├── index.js
│   ├── package.json
│   └── package-lock.json
│
├── src/
│   ├── components/
│   ├── data/
│   │   └── training_data.json
│   └── App.jsx
│
├── models/                  # Local model files (not committed)
├── Modelfile
├── package.json
├── package-lock.json
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- Python (for dataset preparation)
- Ollama
- Git

### 1. Clone the repository

```bash
git clone https://github.com/bulbul884/AI-Powered-Support-Assistant-LLM-Fine-Tuning.git
```

### 2. Navigate to the project

```bash
cd AI-Powered-Support-Assistant-LLM-Fine-Tuning
```

### 3. Install frontend dependencies

```bash
npm install
```

### 4. Install backend dependencies

```bash
cd server
npm install
cd ..
```

### 5. Set up the fine-tuned model

The GGUF model file is not included in this repository because of its large size.

Download or copy the exported model file into the `models/` directory, using the filename expected by the Modelfile.

Create the Ollama model:

```bash
ollama create qwen-support -f Modelfile
```

### 6. Start the backend

Open a terminal:

```bash
npm run server
```

Backend URL:

```text
http://localhost:3001
```

### 7. Start the frontend

Open another terminal in the project root:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## API Endpoint

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check backend status |
| POST | `/api/chat` | Send messages to the AI assistant |

## Current Limitations

- The training dataset currently contains 20 examples.
- Model response quality requires further evaluation and improvement.
- The model runs locally through Ollama.
- Cloud deployment is not yet configured.

## Future Improvements

- Expand the customer support dataset.
- Improve fine-tuning and model evaluation.
- Add persistent chat history.
- Improve error handling.
- Deploy the application with a suitable model-hosting solution.

## Author

**Bulbul Kumari**

GitHub: [bulbul884](https://github.com/bulbul884)

---

*This project was developed as a hands-on learning project to explore LLM fine-tuning, backend development, and AI application integration.*