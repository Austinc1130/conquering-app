// Scripture quotations taken from The Holy Bible, New International Version® NIV®. Copyright © 1973, 1978, 1984, 2011 by Biblica, Inc.
// Used by permission. All rights reserved worldwide.
const VERSES=[
[
"Joshua 1:9",
"Have I not commanded you? Be strong and courageous. Do not be afraid; do not be discouraged, for the LORD your God will be with you wherever you go."
],
[
"Philippians 4:13",
"I can do all this through him who gives me strength."
],
[
"Proverbs 16:3",
"Commit to the LORD whatever you do, and he will establish your plans."
],
[
"Colossians 3:23",
"Whatever you do, work at it with all your heart, as working for the Lord, not for human masters,"
],
[
"Galatians 6:9",
"Let us not become weary in doing good, for at the proper time we will reap a harvest if we do not give up."
],
[
"Proverbs 21:5",
"The plans of the diligent lead to profit as surely as haste leads to poverty."
],
[
"Psalm 118:24",
"The LORD has done it this very day; let us rejoice today and be glad."
],
[
"Proverbs 3:5",
"Trust in the LORD with all your heart and lean not on your own understanding;"
],
[
"1 Corinthians 16:13",
"Be on your guard; stand firm in the faith; be courageous; be strong."
],
[
"Psalm 23:1",
"The LORD is my shepherd, I lack nothing."
],
[
"Proverbs 13:11",
"Dishonest money dwindles away, but whoever gathers money little by little makes it grow."
],
[
"Matthew 6:33",
"But seek first his kingdom and his righteousness, and all these things will be given to you as well."
],
[
"Psalm 37:4",
"Take delight in the LORD, and he will give you the desires of your heart."
],
[
"Romans 12:12",
"Be joyful in hope, patient in affliction, faithful in prayer."
],
[
"Philippians 4:6",
"Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God."
],
[
"Proverbs 27:17",
"As iron sharpens iron, so one person sharpens another."
],
[
"Isaiah 40:31",
"but those who hope in the LORD will renew their strength. They will soar on wings like eagles; they will run and not grow weary, they will walk and not be faint."
],
[
"1 Peter 5:7",
"Cast all your anxiety on him because he cares for you."
],
[
"Psalm 90:12",
"Teach us to number our days, that we may gain a heart of wisdom."
],
[
"2 Corinthians 5:7",
"For we live by faith, not by sight."
],
[
"Proverbs 14:23",
"All hard work brings a profit, but mere talk leads only to poverty."
],
[
"Psalm 121:2",
"My help comes from the LORD, the Maker of heaven and earth."
],
[
"1 Corinthians 16:14",
"Do everything in love."
],
[
"Hebrews 11:1",
"Now faith is confidence in what we hope for and assurance about what we do not see."
],
[
"Proverbs 16:9",
"In their hearts humans plan their course, but the LORD establishes their steps."
],
[
"Psalm 56:3",
"When I am afraid, I put my trust in you."
],
[
"2 Timothy 1:7",
"For the Spirit God gave us does not make us timid, but gives us power, love and self-discipline."
],
[
"Psalm 119:105",
"Your word is a lamp for my feet, a light on my path."
],
[
"Ecclesiastes 4:9",
"Two are better than one, because they have a good return for their labor:"
],
[
"Jeremiah 29:11",
"“For I know the plans I have for you,” declares the LORD, “plans to prosper you and not to harm you, plans to give you hope and a future.”"
],
[
"Romans 8:31",
"What, then, shall we say in response to these things? If God is for us, who can be against us?"
]
];
const verseOf=d=>VERSES[Math.round(Date.UTC(...d.split("-").map((x,i)=>i===1?x-1:+x))/864e5)%VERSES.length];
