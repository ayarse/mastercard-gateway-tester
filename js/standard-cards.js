// Standard test cards for quick autofill
const standardCards = {
  approved: [
    { brand: "Mastercard", number: "5123450000000008", expiry: "01/39", cvv: "100", response: "APPROVED" },
    { brand: "Visa", number: "4508750015741019", expiry: "01/39", cvv: "100", response: "APPROVED" },
    { brand: "Discover", number: "6011003179988686", expiry: "01/39", cvv: "100", response: "APPROVED" },
    { brand: "JCB", number: "3528000000000007", expiry: "01/39", cvv: "100", response: "APPROVED" },
    { brand: "Diners Club", number: "30123400000000", expiry: "01/39", cvv: "100", response: "APPROVED" },
    { brand: "Maestro", number: "5000000000000000005", expiry: "01/39", cvv: "100", response: "APPROVED" },
    { brand: "UnionPay", number: "6201089999995464", expiry: "01/39", cvv: "100", response: "APPROVED" }
  ],
  declined: [
    { brand: "Mastercard", number: "2223000000000007", expiry: "05/39", cvv: "102", response: "DECLINED" },
    { brand: "Visa", number: "4012000033330026", expiry: "05/39", cvv: "102", response: "DECLINED" }
  ],
  expired: [
    { brand: "Mastercard", number: "5111111111111118", expiry: "04/27", cvv: "100", response: "EXPIRED_CARD" }
  ]
};

// Test card data organized by categories
const testCards = {
  "Standard Cards": [
    ...standardCards.approved,
    ...standardCards.declined,
    ...standardCards.expired
  ],
  "Response Testing": [
    { brand: "Any Card", number: "Use any card", expiry: "01/39", cvv: "100", response: "APPROVED", category: "response" },
    { brand: "Any Card", number: "Use any card", expiry: "05/39", cvv: "102", response: "DECLINED", category: "response" },
    { brand: "Any Card", number: "Use any card", expiry: "04/27", cvv: "100", response: "EXPIRED_CARD", category: "response" },
    { brand: "Any Card", number: "Use any card", expiry: "08/28", cvv: "100", response: "TIMED_OUT", category: "response" },
    { brand: "Any Card", number: "Use any card", expiry: "01/37", cvv: "100", response: "ACQUIRER_SYSTEM_ERROR", category: "response" },
    { brand: "Any Card", number: "Use any card", expiry: "02/37", cvv: "100", response: "UNSPECIFIED_FAILURE", category: "response" }
  ],
  "CVV Testing": [
    { brand: "Any Card", number: "Use any card", expiry: "01/39", cvv: "100", response: "CVV MATCH", category: "cvv" },
    { brand: "Any Card", number: "Use any card", expiry: "01/39", cvv: "101", response: "CVV NOT_PROCESSED", category: "cvv" },
    { brand: "Any Card", number: "Use any card", expiry: "01/39", cvv: "102", response: "CVV NO_MATCH", category: "cvv" },
    { brand: "AmEx", number: "Use AmEx card", expiry: "01/39", cvv: "1000", response: "CVV MATCH", category: "cvv" },
    { brand: "AmEx", number: "Use AmEx card", expiry: "01/39", cvv: "1010", response: "CVV NOT_PROCESSED", category: "cvv" },
    { brand: "AmEx", number: "Use AmEx card", expiry: "01/39", cvv: "1020", response: "CVV NO_MATCH", category: "cvv" }
  ]
};

// AVS responses data
const avsResponses = [
  { street: "Alpha St", response: "ADDRESS_MATCH", category: "avs" },
  { street: "Gamma St", response: "NOT_VERIFIED", category: "avs" },
  { street: "November St", response: "NO_MATCH", category: "avs" },
  { street: "Romeo St", response: "SERVICE_NOT_AVAILABLE_RETRY", category: "avs" },
  { street: "Whiskey St", response: "ZIP_MATCH", category: "avs" },
  { street: "X-ray St", response: "ADDRESS_ZIP_MATCH", category: "avs" },
  { street: "Kilo St", response: "NAME_MATCH", category: "avs" },
  { street: "Oscar St", response: "NAME_ADDRESS_MATCH", category: "avs" }
];

// Helper function to get random actual card (not "Use any card" entries)
function getRandomActualCard(requestedBrand) {
  // Get all actual card numbers (not "Use any card" entries)
  const actualCards = testCards["Standard Cards"].filter(card => 
      !card.number.toLowerCase().includes('use any card') && 
      !card.number.toLowerCase().includes('use amex card')
  );
  
  // If a specific brand is requested and it's not "Any Card", try to find that brand
  if (requestedBrand && requestedBrand !== "Any Card") {
      const brandCards = actualCards.filter(card => 
          card.brand.toLowerCase().includes(requestedBrand.toLowerCase()) ||
          requestedBrand.toLowerCase().includes(card.brand.toLowerCase())
      );
      
      if (brandCards.length > 0) {
          return brandCards[Math.floor(Math.random() * brandCards.length)];
      }
  }
  
  // For AmEx requests, try to find an actual AmEx card or fall back to any card
  if (requestedBrand && requestedBrand.toLowerCase().includes('amex')) {
      // Since there's no AmEx in standard cards, we'll return a random card
      // but could be extended to include AmEx cards in the future
      return actualCards[Math.floor(Math.random() * actualCards.length)];
  }
  
  // Return a random card from all actual cards
  return actualCards[Math.floor(Math.random() * actualCards.length)];
}
