const fs = require("fs");

const parseJsonResponse = (text) => {
  const cleaned = text
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  return JSON.parse(cleaned);
};

const identifyProductFromImage = async (imagePath, mimeType) => {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is missing in backend/.env");
  }

  const base64Image = fs.readFileSync(imagePath, {
    encoding: "base64",
  });

  const response = await fetch(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.APP_URL || "http://localhost:5173",
        "X-Title": "NoCompromise",
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || "openrouter/free",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `
                // Analyze this product image carefully.

                // Return ONLY valid JSON.

                // Format:
                // {
                //   "brand":"",
                //   "product":"",
                //   "category":"",
                //   "color":"",
                //   "searchQuery":""
                // }

                // searchQuery should be optimized for shopping search.
                
                searchQuery should include:
                  - exact brand
                  - exact model name
                  - category

                Optimize for Indian e-commerce search.
              `,
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:${mimeType};base64,${base64Image}`,
                },
              },
            ],
          },
        ],
      }),
    },
  );

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(
      data.error?.metadata?.raw ||
        data.error?.message ||
        "OpenRouter request failed",
    );
    error.statusCode = data.error?.code || response.status;
    throw error;
  }

  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("OpenRouter returned an empty response");
  }

  return parseJsonResponse(content);
};

module.exports = {
  identifyProductFromImage,
};
