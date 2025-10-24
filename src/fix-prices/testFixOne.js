const axios = require("axios");


const baseURL = "https://secrab.store/wp-json/wc/v3/products"; // API Endpoint
const auth = {
  username: "ck_4d9c13961418749421217115936a25044cf6b3d5",   
  password: "cs_a530bd4d983101662babb23acc8b378fd0bf1b21" 
};

// TEST PRODUCT ID
const TEST_PRODUCT_ID = 13601148; // change this to a real product ID

const MARKUP = 1.1; // 10% higher

async function testFixOne() {
  try {
    console.log(`🔍 Fetching product ${TEST_PRODUCT_ID}...`);

    // Fetch product
    const { data: product } = await axios.get(`${baseURL}/${TEST_PRODUCT_ID}`, { auth });

    const sale = parseFloat(product.sale_price || 0);
    const regular = parseFloat(product.regular_price || 0);

    console.log(`Before → Regular: ${regular}, Sale: ${sale}`);

    if (sale > 0 && regular > 1000) {
      const newRegular = (sale * MARKUP).toFixed(2);

      console.log(`Updating Regular Price: ${regular} to ${newRegular}`);

      // Update product
      const { data: updated } = await axios.put(
        `${baseURL}/${TEST_PRODUCT_ID}`,
        { regular_price: newRegular.toString() },
        { auth }
      );

      console.log(`New regular_price: ${updated.regular_price}`);
    } else {
      console.log("Product skipped");
    }

  } catch (err) {
    console.error("Error:", err.response?.data || err.message);
  }
}

// Run the test
testFixOne();
