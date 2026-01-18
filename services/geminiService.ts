// services/geminiService.ts
// Frontend service – CHỈ gọi API nội bộ của app
// KHÔNG gọi Hugging Face trực tiếp
// KHÔNG dùng Buffer
// KHÔNG chứa token

export async function generateImage(prompt: string): Promise<string> {
  if (!prompt || prompt.trim() === "") {
    throw new Error("Prompt không được để trống");
  }

  const response = await fetch("/api/generate-image", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prompt }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API error: ${errorText}`);
  }

  const data = await response.json();

  if (!data.image) {
    throw new Error("Không nhận được ảnh từ server");
  }

  // image là base64 string (đã xử lý bên backend)
  return data.image;
}
