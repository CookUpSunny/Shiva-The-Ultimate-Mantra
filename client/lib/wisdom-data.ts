export interface WisdomCard {
  id: string;
  title: string;
  excerpt: string;
  fullText: string;
  category: string;
}

export interface MantraVerse {
  label: string;
  text: string;
}

export interface MantraData {
  title: string;
  subtitle: string;
  sanskrit: string;
  transliteration: string;
  meaning: MantraVerse[];
  significance: string[];
  benefits: string[];
  practice: string[];
}

export const MANTRA_DATA: MantraData = {
  title: "Maha Mrityunjaya Mantra",
  subtitle: "The Great Death-Conquering Mantra dedicated to Lord Shiva",
  sanskrit:
    "\u0950 \u0924\u094D\u0930\u094D\u092F\u092E\u094D\u092C\u0915\u0902 \u092F\u091C\u093E\u092E\u0939\u0947 \u0938\u0941\u0917\u0928\u094D\u0927\u093F\u0902 \u092A\u0941\u0937\u094D\u091F\u093F\u0935\u0930\u094D\u0927\u0928\u092E\u094D\u0964\n\u0909\u0930\u094D\u0935\u093E\u0930\u0941\u0915\u092E\u093F\u0935 \u092C\u0928\u094D\u0927\u0928\u093E\u0928\u094D\u092E\u0943\u0924\u094D\u092F\u094B\u0930\u094D\u092E\u0941\u0915\u094D\u0937\u0940\u092F \u092E\u093E\u092E\u0943\u0924\u093E\u0924\u094D\u0964\u0964",
  transliteration:
    "Om Tryambakam Yajaamahe Sugandhim Pushtivardhanam\nUrvaarukamiva Bandhanaan Mrityormuksheeya Maamritaat",
  meaning: [
    {
      label: "Om Tryambakam Yajaamahe",
      text: "We worship the Three-Eyed Lord (Shiva)",
    },
    {
      label: "Sugandhim Pushtivardhanam",
      text: "Who is fragrant and nourishes all beings",
    },
    {
      label: "Urvaarukamiva Bandhanaan",
      text: "As the ripened cucumber is automatically liberated from its bondage",
    },
    {
      label: "Mrityormuksheeya Maamritaat",
      text: "May He liberate us from death for the sake of immortality",
    },
  ],
  significance: [
    "Known as the Rudra Mantra or Tryambakam Mantra \u2014 a direct prayer to Shiva for protection",
    "Mrityunjaya signifies \"one who has victory over death,\" a title for Lord Shiva",
    "According to legend, Sage Markandeya used this mantra to save himself from death, receiving it directly from Shiva",
    "Also referred to as Sanjeevani Vidya \u2014 the art of bringing the dead back to life, which Shiva taught to Shukracharya",
    "Found in the Rigveda (RV 7.59.12), one of the most ancient scriptures",
  ],
  benefits: [
    "Heals and protects \u2014 chanted to cure diseases and protect against accidents",
    "Conquers fear of death and liberates the soul from the cycle of birth and death (Samsara)",
    "Improves mental, emotional, and physical health",
    "Helps in overcoming fears and gaining spiritual liberation",
    "Creates powerful spiritual vibrations that purify the practitioner",
  ],
  practice: [
    "Chant 108 times to surround the body and mind with Shiva's protective energy",
    "Best chanted during Brahma Muhurta (early morning before sunrise)",
    "Focus on accurate pronunciation of syllables to create the intended spiritual vibrations",
    "Use a Rudraksha mala for counting repetitions",
    "Chant with sincerity and devotion for maximum effectiveness",
  ],
};

export const WISDOM_DATA: WisdomCard[] = [
  {
    id: "1",
    title: "The Meaning of Om Namah Shivaya",
    excerpt: "This sacred mantra invokes the transformative power of Lord Shiva...",
    fullText: "Om Namah Shivaya is one of the most powerful mantras in Hinduism. 'Om' represents the primordial sound of creation. 'Namah' means 'I bow' or 'adoration.' 'Shivaya' refers to Lord Shiva, the supreme consciousness. Together, this mantra means 'I bow to Shiva' or 'I honor the divine within.' When chanted with devotion, it purifies the mind, removes negativity, and connects the practitioner to the cosmic consciousness that pervades all existence. Regular practice helps dissolve the ego and awakens inner peace.",
    category: "Mantras",
  },
  {
    id: "2",
    title: "The Third Eye of Shiva",
    excerpt: "Lord Shiva's third eye represents the eye of wisdom and spiritual awakening...",
    fullText: "The third eye of Lord Shiva, located on his forehead, symbolizes the destruction of ignorance and the awakening of higher consciousness. While his two physical eyes see the external world, the third eye perceives beyond the material realm into the realm of truth. When opened, it can destroy illusion and reveal ultimate reality. In meditation, focusing on the space between the eyebrows (Ajna chakra) helps activate this inner vision. This practice develops intuition, clarity, and spiritual insight.",
    category: "Symbolism",
  },
  {
    id: "3",
    title: "The Sacred Trishul",
    excerpt: "The trident wielded by Shiva represents the three fundamental aspects of existence...",
    fullText: "The Trishul (trident) is one of the most recognizable symbols associated with Lord Shiva. Its three prongs represent multiple triads: creation, preservation, and destruction; past, present, and future; the three gunas (qualities) of sattva, rajas, and tamas. It signifies Shiva's power to destroy evil and ignorance. In spiritual practice, meditating on the trishul helps practitioners understand the cyclical nature of existence and their role within the cosmic dance of creation and dissolution.",
    category: "Symbolism",
  },
  {
    id: "4",
    title: "Benefits of Daily Meditation",
    excerpt: "Consistent meditation practice transforms both mind and body...",
    fullText: "Scientific research confirms what yogis have known for millennia: daily meditation rewires the brain for peace and clarity. Regular practice reduces cortisol levels, lowering stress and anxiety. It increases gray matter in areas associated with learning, memory, and emotional regulation. Meditators report improved focus, better sleep, and enhanced creativity. When combined with sacred mantras like Om Namah Shivaya, the practice becomes even more powerful, connecting physical benefits with spiritual growth and inner transformation.",
    category: "Practice",
  },
  {
    id: "5",
    title: "Shiva as Nataraja",
    excerpt: "The cosmic dancer represents the eternal rhythm of creation and dissolution...",
    fullText: "As Nataraja, the Lord of Dance, Shiva performs the Tandava - the cosmic dance that creates, sustains, and dissolves the universe. His dancing form represents the continuous flow of energy in the cosmos. The ring of fire surrounding him symbolizes samsara, the cycle of birth and death. His raised foot offers liberation to devotees, while his planted foot crushes the demon of ignorance. Meditating on Nataraja reminds us that change is constant, and in that dance of impermanence, we find eternal truth.",
    category: "Symbolism",
  },
  {
    id: "6",
    title: "The Power of Consistency",
    excerpt: "Even a few minutes of daily practice yields profound results over time...",
    fullText: "The ancient sages understood that spiritual progress comes through steady, consistent effort. Like drops of water that eventually carve through stone, daily meditation slowly but surely transforms consciousness. Starting with just 5 minutes a day builds the foundation for deeper practice. The key is regularity - meditating at the same time each day creates a powerful habit. Over weeks and months, practitioners notice increased peace, clarity, and connection to their deeper self. Trust the process and honor your commitment.",
    category: "Practice",
  },
  {
    id: "7",
    title: "Mount Kailash: Shiva's Abode",
    excerpt: "This sacred mountain in the Himalayas is revered as the earthly home of Lord Shiva...",
    fullText: "Mount Kailash, rising 6,638 meters in the Tibetan Himalayas, is considered the most sacred mountain in the world by Hindus, Buddhists, Jains, and followers of Bon. It is believed to be the abode of Lord Shiva and his consort Parvati. Pilgrims circumambulate the mountain in a journey called Kora or Parikrama. While physical pilgrimage may not be possible for all, meditation allows us to journey inward to our own inner Kailash - the peak of consciousness where Shiva eternally resides within each of us.",
    category: "Sacred Places",
  },
  {
    id: "8",
    title: "The Crescent Moon",
    excerpt: "Shiva wears the crescent moon as an ornament, symbolizing mastery over time...",
    fullText: "The crescent moon adorning Shiva's hair represents his control over time and the mind. The moon waxes and wanes, symbolizing the cycles of creation and dissolution. By wearing it, Shiva shows mastery over these cycles. The cool moonlight also represents the calm, cooling nature of the divine consciousness - a reminder that even in the heat of life's challenges, we can access inner peace. In meditation, visualizing the crescent moon can help calm an agitated mind and connect with the serene aspect of divine consciousness.",
    category: "Symbolism",
  },
];
