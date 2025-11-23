// Card data
export const cards = [
    {
        name: "The FOMO Fool",
        image: "assets/cards/the fomo fool.png",
        description: "A character with wide eyes, running towards a cliff edge with a 'BUY NOW' sign"
    },
    {
        name: "The Gas Fee Magician",
        image: "assets/cards/the gas fee magician.jpg",
        description: "A wizard manipulating ethereum gas prices with a magical gas pump wand"
    },
    {
        name: "The Shill Priestess",
        image: "assets/cards/the shill priestess.jpg",
        description: "A mystical figure surrounded by social media screens and price predictions"
    },
    {
        name: "The Rugged Emperor",
        image: "assets/cards/the rugged emperor.png",
        description: "A fallen king in a tattered business suit, sitting on a broken throne"
    },
    {
        name: "The Moonboy Mirage",
        image: "assets/cards/the moonboy mirage.png",
        description: "A dreamy figure reaching for a massive moon with a rocket ship in the background"
    },
    {
        name: "The HODL Hermit",
        image: "assets/cards/the hold hermit.png",
        description: "A wise figure in a cave surrounded by long-term charts and a treasure chest"
    },
    {
        name: "The Pump & Dump Wheel",
        image: "assets/cards/the pump and dump wheel.png",
        description: "A wheel of fortune with crypto symbols, spinning coins, and price charts"
    },
    {
        name: "The Rugpull Tower",
        image: "assets/cards/the rugpull tower.png",
        description: "A tall tower crumbling with investors falling and disappearing coins"
    },
    {
        name: "The Jeet Devil",
        image: "assets/cards/the jeet devil.png",
        description: "A mischievous figure with a 'SELL' button, surrounded by falling prices"
    },
    {
        name: "The Diamond Hand Star",
        image: "assets/cards/the diamond hand star.png",
        description: "A celestial figure with diamond hands, surrounded by stars and a perfect chart"
    }
];

// Function to create card preview
export function createCardPreview(card) {
    const cardElement = document.createElement('div');
    cardElement.className = 'card-preview';
    cardElement.innerHTML = `
        <img src="${card.image}" alt="${card.name}" class="card-image">
        <div class="card-name">${card.name}</div>
        <div class="card-description">${card.description}</div>
    `;
    return cardElement;
}

// Function to load cards into the grid
export function loadCards() {
    const cardGrid = document.querySelector('.card-grid');
    if (!cardGrid) {
        console.error("Could not find card grid");
        return;
    }

    // Clear existing cards
    cardGrid.innerHTML = '';

    // Add cards to grid
    cards.forEach(card => {
        const cardElement = createCardPreview(card);
        cardGrid.appendChild(cardElement);
    });
} 