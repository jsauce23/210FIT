/* =====================================================================
   210FIT SETTINGS — this is the only file that changes week to week.

   1) Update WEEK every week (menu label + meals).
      - isNew: true  shows a red "New" badge
      - macros are optional: macros: { p: 39, c: 410 }  (protein g, calories, Lean size)
      - photo: a link to the dish photo. For your own photos, put them in
        assets/meals/ and use photo: "assets/meals/your-photo.jpg"
   2) SITE holds links and the order cutoff. Change only if those change.
   ===================================================================== */

window.WEEK = {
  label: "Week of Nov 29",
  performance: [
    { name: "Sweet Chili Chicken", photo: "assets/meals/sweet-chili-chicken.webp", sides: "Jasmine rice, garlic roasted green beans", isNew: true },
    { name: "Sweet Colored Peppers & Quinoa Turkey Hash", photo: "assets/meals/turkey-quinoa-hash.webp", sides: "Bell peppers, quinoa, seasoned ground turkey" },
    { name: "Beef Teriyaki Meatballs", photo: "assets/meals/teriyaki-meatballs.webp", sides: "Vegetable rice" },
    { name: "Southwest Chicken Fajitas", photo: "https://images.pexels.com/photos/2015191/pexels-photo-2015191.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop", sides: "Fajita veggies, Cholula hot sauce" },
    { name: "Loaded Turkey Potato Bowl", photo: "https://images.pexels.com/photos/7837785/pexels-photo-7837785.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop", sides: "Roasted corn, pineapple pico de gallo, low-fat cheese" }
  ],
  breakfast: [
    { name: "Bacon Potato & Egg Bites", photo: "https://images.pexels.com/photos/5639249/pexels-photo-5639249.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop", sides: "Bacon, potato and egg, baked into grab-and-go bites" },
    { name: "Plain Bagel", photo: "https://images.pexels.com/photos/12043216/pexels-photo-12043216.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop", sides: "Strawberry cream cheese" },
    { name: "Turkey Sausage Egg McMuffin", photo: "https://images.pexels.com/photos/19471375/pexels-photo-19471375.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop", sides: "English muffin, egg, turkey sausage" }
  ]
};

window.SITE = {
  // Where "Check out online" goes. When the site moves off GoDaddy,
  // paste the new online-ordering link (Square, Shopify, etc.) here.
  checkoutUrl: "https://210fitprepmeals.com/shop/ols/categories/combo-plan-meals",
  singleUrl:   "https://210fitprepmeals.com/shop/ols/categories/single-meals",
  extrasUrl:   "https://210fitprepmeals.com/shop/ols/categories/extras",
  giftUrl:     "https://210fitprepmeals.com/gift-cards",
  accountUrl:  "https://210fitprepmeals.com/m/account",

  cutoffDay: 6,     // 0 = Sunday ... 6 = Saturday
  cutoffHour: 18,   // 24-hour clock, Central time (18 = 6 PM)
  cutoffText: "Saturday at 6 PM",

  phone: "+12103034335"
};
