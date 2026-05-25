const axios = require("axios");

const searchProducts = async (query) => {
  try {
    const response = await axios.get("https://serpapi.com/search.json", {
      params: {
        engine: "google_shopping",
        q: query,

        google_domain: "google.co.in",
        gl: "in",
        hl: "en",

        api_key: process.env.SERPAPI_API_KEY,
      },
    });

    const shoppingResults = response.data.shopping_results || [];

    const cleanedResults = shoppingResults.map((item) => ({
      title: item.title,
      price: item.price,
      rating: item.rating,
      reviews: item.reviews,
      source: item.source,
      thumbnail: item.thumbnail,
      link: item.product_link,
    }));

    return cleanedResults;
  } catch (error) {
    console.log("SERPAPI ERROR:", error.message);
    throw error;
  }
};

module.exports = {
  searchProducts,
};
