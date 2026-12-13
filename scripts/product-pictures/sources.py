B='https://vapeseurope.com/cdn/shop/files/'
m18={
"Cherry Peach Lemonade":"Cherry_Peach_Lemonade_335bfd8c-2ea0-4b49-9270-89d35467471b.jpg",
"Triple Melon":"Triple_Melon_ca128751-74bd-4808-84b8-6c9ad6115bad.jpg",
"White Peach Razz":"White-Peach-Razz.jpg",
"Strawberry Banana":"Strawberry-Banana_04aa07e1-1582-4b60-b808-adb9f9d4c400.jpg",
"Mixed Berries":"Mixed-Berries_1dd1af67-0cd1-40d2-9d92-a977216e1971.jpg",
"Lady Killa":"Lady_Killa_315a132e-787c-46d0-9820-b9170f7f2294.jpg",
"Sour Apple Ice":"Sour-Apple-Ice_705191c0-45a4-49a2-b52a-56b78105a7be.jpg",
"Watermelon Lychee":"Watermelon_Lychee.jpg",
"Cool Mint":"Cool-Mint_04247542-3a60-4f25-9f3d-a1a15a5f90e4.jpg",
"Cherry Watermelon Freeze":"Cherry-Watermelon-Freeze.jpg",
"Gummy Bear":"Gummy-Bear_fd141de0-939f-4c2e-b816-50514b955b08.jpg",
"Hawaii":"Hawaii_ed600ea2-e589-48f3-ba83-af523ddb3049.jpg",
"Strawberry Kiwi":"Strawberry-Kiwi_b3f5c306-e9e8-4204-ad35-5d996529c556.jpg",
"Cherry Cola":"Cherry-Cola_7adde98b-f841-4ecb-a5a2-5e5f048fd622.jpg",
"Passion Fruit Kiwi":"Passion-Fruit-Kiwi_274bb1f3-1180-4829-be4d-a47ec2467123.jpg",
}
m10={
"Tropical Punch":"TROPICAL-PUNCH.jpg","Fizzy Cherry Cola":"FIZZY-CHERRY-COLA.jpg",
"Strawberry Pomegranate":"STRAWBERRY-POMMEGRANATE.jpg","Blue Razz Cherry":"BLUE-RAZZ-CHERRY.jpg",
"Watermelon Ice":"Watermelon-Ice.jpg","Banana Ice":"BANANA-ICE.jpg",
"Strawberry Raspberry Ice":"47-STRAWBERRY-RASPBERRY-ICE.jpg","Watermelon Lychee":"WATERMELON-LYCHEE.jpg",
"Tropicana Zest":"04-Tropicana-Zest_b6baede3-a30d-4652-85a8-d2b42e3b7d78.webp","Double Apple":"DOUBLE-APPLE.jpg",
"Mixed Berry":"MIXED-BERRY.jpg","Lush Ice":"LUSH-ICE.jpg","Gummy Bear":"GUMMY-BEAR.jpg",
"Sunny Fruit Sparkling":"05-Sunny-Fruit-Spark_fefce10a-e030-41aa-8ce1-3955eeea9a9a.webp",
"Strawberry Ice":"Strawberry-Ice.jpg","Cherry Berry":"cherry_berry.jpg","Blueberry Kiwi":"BLUEBERRY-KIWI.jpg",
"Kiwi Passion Fruit Guava":"kiwi-passion-fruit-guava.jpg","Cola Ice":"COLA-ICE.jpg",
}
def slug(c,f): return c.replace('JNR ','jnr-').lower()+'-'+f.lower().replace(' ','-')
ITEMS=[("JNR 18K",f,slug("JNR 18K",f),B+u) for f,u in m18.items()]+[("JNR 10K",f,slug("JNR 10K",f),B+u) for f,u in m10.items()]
