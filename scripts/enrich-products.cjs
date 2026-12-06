const fs = require('fs');
const path = require('path');

const productsPath = path.join(__dirname, '..', 'src', 'data', 'products.json');
const rawProducts = JSON.parse(fs.readFileSync(productsPath, 'utf8'));

// EAN-13 prefix 890 for India
// Map explicit shape and physical dimensions {w, h, d} in cm
const productMetadata = {
  // Staples
  prod_1: { shape: 'pouch', dimensions: { w: 26, h: 38, d: 12 }, ean: '8901030022212' }, // Aashirvaad Atta 5kg
  prod_3: { shape: 'pouch', dimensions: { w: 16, h: 22, d: 6 }, ean: '8901058852331' },  // Tata Toor Dal 1kg
  prod_4: { shape: 'pouch', dimensions: { w: 24, h: 36, d: 10 }, ean: '8901144001021' }, // India Gate Rice 5kg
  prod_14: { shape: 'pouch', dimensions: { w: 14, h: 20, d: 5 }, ean: '8901058850016' }, // Tata Salt 1kg
  prod_15: { shape: 'pouch', dimensions: { w: 24, h: 34, d: 10 }, ean: '8906001020054' },// Madhur Sugar 5kg
  prod_34: { shape: 'pouch', dimensions: { w: 16, h: 22, d: 6 }, ean: '8904083500213' }, // 24 Mantra Moong Dal 1kg
  prod_49: { shape: 'box', dimensions: { w: 18, h: 24, d: 7 }, ean: '8901233010411' },   // Nutrela Soya Chunks 1kg
  prod_51: { shape: 'box', dimensions: { w: 16, h: 23, d: 8 }, ean: '8901491101828' },   // Quaker Oats 1kg
  prod_55: { shape: 'carton', dimensions: { w: 9, h: 19, d: 9 }, ean: '8904109403018' },  // Patanjali Cow Ghee 1L

  // Oils & Masalas
  prod_2: { shape: 'bottle', dimensions: { w: 9, h: 28, d: 9 }, ean: '8906007280124' },  // Fortune Sunflower Oil 1L
  prod_11: { shape: 'box', dimensions: { w: 8.5, h: 12.5, d: 3.5 }, ean: '8901178101018' },// Everest Garam Masala 100g
  prod_12: { shape: 'box', dimensions: { w: 9.5, h: 14, d: 4 }, ean: '8906012670019' }, // Catch Turmeric 200g
  prod_13: { shape: 'bottle', dimensions: { w: 9, h: 27, d: 9 }, ean: '8901030018116' }, // Dhara Mustard Oil 1L
  prod_33: { shape: 'box', dimensions: { w: 8.5, h: 12.5, d: 3.5 }, ean: '8901117101017' },// MDH Deggi Mirch 100g
  prod_36: { shape: 'jar', dimensions: { w: 18, h: 32, d: 14 }, ean: '8901088001016' },  // Saffola Gold 5L Jar

  // Beverages
  prod_5: { shape: 'box', dimensions: { w: 12, h: 19, d: 7 }, ean: '8901058002019' },    // Tata Tea Gold 500g
  prod_6: { shape: 'jar', dimensions: { w: 7.5, h: 14, d: 7.5 }, ean: '8901030030118' }, // Bru Coffee Jar 100g
  prod_37: { shape: 'jar', dimensions: { w: 11, h: 21, d: 11 }, ean: '8901233020014' },  // Bournvita Jar 1kg
  prod_41: { shape: 'carton', dimensions: { w: 7.5, h: 21, d: 7.5 }, ean: '8901207010126' },// Real Mixed Fruit Juice 1L
  prod_50: { shape: 'bottle', dimensions: { w: 8.5, h: 29, d: 8.5 }, ean: '8901207020019' },// Rooh Afza 750ml
  prod_57: { shape: 'box', dimensions: { w: 16, h: 18, d: 10 }, ean: '8906080280016' },  // Paper Boat Aamras Pack

  // Snacks & Biscuits
  prod_7: { shape: 'box', dimensions: { w: 18, h: 11, d: 8 }, ean: '8901719101014' },    // Parle-G 800g
  prod_8: { shape: 'box', dimensions: { w: 16, h: 10, d: 7 }, ean: '8901063010115' },    // Britannia Good Day 600g
  prod_9: { shape: 'pouch', dimensions: { w: 18, h: 24, d: 6 }, ean: '8904063201017' },  // Haldiram Bhujia Sev 400g
  prod_10: { shape: 'pouch', dimensions: { w: 22, h: 26, d: 10 }, ean: '8901058860015' },// Maggi 12-pack 840g
  prod_35: { shape: 'box', dimensions: { w: 20, h: 29, d: 9 }, ean: '8901499010115' },   // Kellogg's Corn Flakes 1kg
  prod_38: { shape: 'bottle', dimensions: { w: 9, h: 27, d: 8 }, ean: '8901030040117' }, // Kissan Ketchup 950g
  prod_42: { shape: 'pouch', dimensions: { w: 17, h: 24, d: 7 }, ean: '8901491101019' },  // Lay's Magic Masala 115g
  prod_43: { shape: 'pouch', dimensions: { w: 16, h: 23, d: 6 }, ean: '8901491102016' },  // Kurkure Masala Munch 140g
  prod_47: { shape: 'can', dimensions: { w: 11, h: 13, d: 11 }, ean: '8904063202014' },   // Haldiram Gulab Jamun Tin 1kg
  prod_56: { shape: 'box', dimensions: { w: 18, h: 10, d: 6 }, ean: '8901725121013' },   // Sunfeast Dark Fantasy 300g
  prod_58: { shape: 'pouch', dimensions: { w: 13, h: 17, d: 3 }, ean: '8901030050116' },  // Knorr Soup 4-pack

  // Dairy & Frozen
  prod_16: { shape: 'carton', dimensions: { w: 7.5, h: 20, d: 7.5 }, ean: '8901262010018' },// Amul Taaza Milk 1L
  prod_17: { shape: 'carton', dimensions: { w: 13, h: 7, d: 5.5 }, ean: '8901262020017' },  // Amul Butter 500g
  prod_18: { shape: 'carton', dimensions: { w: 11, h: 11, d: 3 }, ean: '8901262030016' },  // Mother Dairy Paneer 200g
  prod_19: { shape: 'jar', dimensions: { w: 10, h: 9, d: 10 }, ean: '8906087110019' },    // Epigamia Greek Yogurt 400g
  prod_45: { shape: 'carton', dimensions: { w: 7.5, h: 19, d: 7.5 }, ean: '8901262040015' },// Amul Buttermilk 1L
  prod_46: { shape: 'pouch', dimensions: { w: 18, h: 22, d: 6 }, ean: '8906015500016' },  // McCain French Fries 420g

  // Household & Cleaning
  prod_20: { shape: 'pouch', dimensions: { w: 20, h: 28, d: 8 }, ean: '8901030060016' },  // Surf Excel Matic 2kg
  prod_21: { shape: 'bottle', dimensions: { w: 9, h: 26, d: 6 }, ean: '8901030070015' },  // Vim Gel Lemon 750ml
  prod_22: { shape: 'bottle', dimensions: { w: 10, h: 28, d: 6 }, ean: '8901030080014' }, // Harpic Power Plus 1L
  prod_23: { shape: 'bottle', dimensions: { w: 14, h: 30, d: 9 }, ean: '8901030090013' }, // Lizol Surface Cleaner 2L
  prod_39: { shape: 'bottle', dimensions: { w: 11, h: 26, d: 7 }, ean: '8901030100019' }, // Comfort Conditioner 860ml
  prod_48: { shape: 'box', dimensions: { w: 11, h: 9, d: 5 }, ean: '8901023010012' },    // Good Knight Flash Vaporizer
  prod_52: { shape: 'pouch', dimensions: { w: 20, h: 28, d: 8 }, ean: '8901030110018' },  // Ariel Matic Powder 2kg
  prod_60: { shape: 'bottle', dimensions: { w: 10, h: 27, d: 6 }, ean: '8901030120017' }, // Colin Glass Cleaner 500ml

  // Personal Care
  prod_24: { shape: 'box', dimensions: { w: 14, h: 8.5, d: 4.5 }, ean: '8901396010015' },// Dettol Soap 4-Pack
  prod_25: { shape: 'box', dimensions: { w: 21, h: 5, d: 4.5 }, ean: '8901314010018' },  // Colgate Strong Teeth Twin
  prod_26: { shape: 'bottle', dimensions: { w: 9, h: 24, d: 5.5 }, ean: '8901030130016' },// Head & Shoulders Shampoo 650ml
  prod_27: { shape: 'jar', dimensions: { w: 9.5, h: 6.5, d: 9.5 }, ean: '8901030140015' },// Nivea Soft Cream 300ml
  prod_40: { shape: 'box', dimensions: { w: 15, h: 9, d: 5 }, ean: '8901088010018' },    // Santoor Soap 4-Pack
  prod_44: { shape: 'box', dimensions: { w: 20, h: 5, d: 4 }, ean: '8901207030018' },    // Dabur Red Toothpaste
  prod_59: { shape: 'box', dimensions: { w: 16, h: 20, d: 8 }, ean: '8901030150014' },   // Whisper Ultra Pads

  // Fruits & Vegetables
  prod_28: { shape: 'box', dimensions: { w: 22, h: 12, d: 16 }, ean: '8908001010011' },  // Shimla Apples
  prod_29: { shape: 'box', dimensions: { w: 20, h: 12, d: 14 }, ean: '8908001020010' },  // Robusta Bananas
  prod_30: { shape: 'box', dimensions: { w: 22, h: 16, d: 18 }, ean: '8908001030019' },  // Nashik Onions
  prod_31: { shape: 'box', dimensions: { w: 24, h: 16, d: 18 }, ean: '8908001040018' },  // Agra Potatoes
  prod_32: { shape: 'box', dimensions: { w: 20, h: 12, d: 16 }, ean: '8908001050017' },  // Country Tomatoes
  prod_53: { shape: 'box', dimensions: { w: 26, h: 12, d: 18 }, ean: '8908001060016' },  // Alphonso Mangoes Box
  prod_54: { shape: 'box', dimensions: { w: 18, h: 10, d: 14 }, ean: '8908001070015' }   // Green Capsicum Tray
};

const enrichedProducts = rawProducts.map((p) => {
  const meta = productMetadata[p.id] || {
    shape: 'box',
    dimensions: { w: 14, h: 18, d: 7 },
    ean: `8901000000${p.id.replace('prod_', '').padStart(3, '0')}`
  };

  return {
    ...p,
    ean: meta.ean,
    image: `/products/${p.id}.webp`,
    shape: meta.shape,
    dimensions: meta.dimensions
  };
});

fs.writeFileSync(productsPath, JSON.stringify(enrichedProducts, null, 2), 'utf8');
console.log(`Enriched all ${enrichedProducts.length} products with EAN, image, shape, and dimensions.`);
