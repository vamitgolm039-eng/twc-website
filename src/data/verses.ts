// "Verse of the day" on the homepage: one a day, in turn (King James Version, public domain).
export const verses: { text: string; ref: string }[] = [
  { text: "The fire shall ever be burning upon the altar; it shall never go out.", ref: "Leviticus 6:13" },
  { text: "O come, let us worship and bow down: let us kneel before the LORD our maker.", ref: "Psalm 95:6" },
  { text: "God is a Spirit: and they that worship him must worship him in spirit and in truth.", ref: "John 4:24" },
  { text: "Enter into his gates with thanksgiving, and into his courts with praise: be thankful unto him, and bless his name.", ref: "Psalm 100:4" },
  { text: "I will bless the LORD at all times: his praise shall continually be in my mouth.", ref: "Psalm 34:1" },
  { text: "Let every thing that hath breath praise the LORD. Praise ye the LORD.", ref: "Psalm 150:6" },
  { text: "Be still, and know that I am God: I will be exalted among the heathen, I will be exalted in the earth.", ref: "Psalm 46:10" },
  { text: "But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.", ref: "Isaiah 40:31" },
  { text: "Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.", ref: "Philippians 4:6" },
  { text: "Rejoice evermore. Pray without ceasing. In every thing give thanks: for this is the will of God in Christ Jesus concerning you.", ref: "1 Thessalonians 5:16-18" },
  { text: "Call unto me, and I will answer thee, and shew thee great and mighty things, which thou knowest not.", ref: "Jeremiah 33:3" },
  { text: "For where two or three are gathered together in my name, there am I in the midst of them.", ref: "Matthew 18:20" },
  { text: "By him therefore let us offer the sacrifice of praise to God continually, that is, the fruit of our lips giving thanks to his name.", ref: "Hebrews 13:15" },
  { text: "I beseech you therefore, brethren, by the mercies of God, that ye present your bodies a living sacrifice, holy, acceptable unto God, which is your reasonable service.", ref: "Romans 12:1" },
  { text: "But thou art holy, O thou that inhabitest the praises of Israel.", ref: "Psalm 22:3" },
  { text: "One thing have I desired of the LORD, that will I seek after; that I may dwell in the house of the LORD all the days of my life, to behold the beauty of the LORD, and to enquire in his temple.", ref: "Psalm 27:4" },
  { text: "And at midnight Paul and Silas prayed, and sang praises unto God: and the prisoners heard them.", ref: "Acts 16:25" },
  { text: "At midnight I will rise to give thanks unto thee because of thy righteous judgments.", ref: "Psalm 119:62" },
  { text: "For his anger endureth but a moment; in his favour is life: weeping may endure for a night, but joy cometh in the morning.", ref: "Psalm 30:5" },
  { text: "If my people, which are called by my name, shall humble themselves, and pray, and seek my face, and turn from their wicked ways; then will I hear from heaven, and will forgive their sin, and will heal their land.", ref: "2 Chronicles 7:14" },
  { text: "Thou art worthy, O Lord, to receive glory and honour and power: for thou hast created all things, and for thy pleasure they are and were created.", ref: "Revelation 4:11" },
  { text: "O worship the LORD in the beauty of holiness: fear before him, all the earth.", ref: "Psalm 96:9" },
  { text: "But the LORD is in his holy temple: let all the earth keep silence before him.", ref: "Habakkuk 2:20" },
  { text: "Pure religion and undefiled before God and the Father is this, To visit the fatherless and widows in their affliction, and to keep himself unspotted from the world.", ref: "James 1:27" },
  { text: "Behold, how good and how pleasant it is for brethren to dwell together in unity!", ref: "Psalm 133:1" },
  { text: "And one cried unto another, and said, Holy, holy, holy, is the LORD of hosts: the whole earth is full of his glory.", ref: "Isaiah 6:3" },
  { text: "Thou wilt shew me the path of life: in thy presence is fulness of joy; at thy right hand there are pleasures for evermore.", ref: "Psalm 16:11" },
  { text: "But seek ye first the kingdom of God, and his righteousness; and all these things shall be added unto you.", ref: "Matthew 6:33" },
  { text: "From the rising of the sun unto the going down of the same the LORD's name is to be praised.", ref: "Psalm 113:3" },
  { text: "Draw nigh to God, and he will draw nigh to you.", ref: "James 4:8" },
];

/** Today's verse (changes at midnight, Ghana time). */
export function verseOfTheDay(now = new Date()) {
  const day = Math.floor(now.getTime() / 86_400_000);
  return verses[day % verses.length];
}
