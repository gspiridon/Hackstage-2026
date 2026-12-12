// Latest Global Records song per artist, with Apple Music's official 30-second preview.
// Found through the iTunes Search API (country=ro), kept only when the album copyright says Global Records.
// Previews are played on the site as Apple provides them; attribution "Apple Music" is shown next to the player.
export type LatestTrack = { title: string; artist: string; date: string; preview: string; cover: string };

export const LATEST: Record<string, LatestTrack> = {
  "adi": {
    "title": "Când timpul face paşi",
    "artist": "EMAA & ADI",
    "date": "2026-10-29",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/2b/40/6e/2b406e6a-5e3f-9800-39b0-cf75575437df/mzaf_12076682648158098204.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/10/60/99/1060992a-a11d-530f-1e5b-7d2bb58597bf/cover.jpg/300x300bb.jpg"
  },
  "alina-eremia": {
    "title": "Let's Do It",
    "artist": "Alina Eremia",
    "date": "2026-09-24",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ae/46/10/ae4610f0-fa1d-37cb-d66d-fd8c267e6e9e/mzaf_6674781435740678486.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/78/1d/46/781d4617-6879-d1c1-1a4d-cafa24970ea0/cover.jpg/300x300bb.jpg"
  },
  "ami": {
    "title": "Doar un om pe acest Pământ",
    "artist": "Ami",
    "date": "2026-12-04",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/8e/4b/81/8e4b8155-3369-59ed-8180-b1937bacbbae/mzaf_7972865662687714332.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/bb/96/eb/bb96eb57-7182-05d0-b5ba-c778918785c8/cover.jpg/300x300bb.jpg"
  },
  "andrei-banuta": {
    "title": "Decembrie",
    "artist": "Andrei Banuta",
    "date": "2026-12-03",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/c9/e5/b9/c9e5b90b-c7f3-79b9-a0d2-363bec64b000/mzaf_13239657650535418016.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/09/23/f8/0923f84e-dae7-9d3c-d2d3-994e0d3926aa/cover.jpg/300x300bb.jpg"
  },
  "andrei-ursu": {
    "title": "Cu tine vreau să îmbătrânesc",
    "artist": "Yuka & Andrei Ursu",
    "date": "2026-11-27",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/47/50/49/475049d1-9ad8-f938-dee8-6daef4ef0459/mzaf_5676019643818803341.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/1e/5b/87/1e5b87b0-677a-42b7-dc00-241bb1d47058/cover.jpg/300x300bb.jpg"
  },
  "antonia": {
    "title": "Levitate",
    "artist": "Gran Error & Antonia",
    "date": "2026-05-11",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/2c/cc/e4/2ccce4e6-4925-8c88-347e-483094ddba5a/mzaf_6143574200896804402.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/a0/44/5a/a0445a47-61d8-8b40-6179-758c5191ab55/cover.jpg/300x300bb.jpg"
  },
  "bastien": {
    "title": "Lose Myself",
    "artist": "LIMON & Bastien",
    "date": "2026-05-29",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/52/0a/da/520adacd-302e-46b9-59a3-80ea0d312dcb/mzaf_18340142078473983852.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/f6/47/e8/f647e840-f8a1-05ef-572e-617016bc8634/cover.jpg/300x300bb.jpg"
  },
  "bianca-dragomir": {
    "title": "Demnitate",
    "artist": "Bianca Dragomir",
    "date": "2025-10-31",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d6/a6/25/d6a625a9-9bb4-9d79-8319-26dc3fb4f477/mzaf_6388298315973605088.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/dd/30/49/dd3049b4-ac93-a483-20d7-133d5a7691b0/cover.jpg/300x300bb.jpg"
  },
  "carlas-dreams": {
    "title": "Seara asta",
    "artist": "Carla's Dreams",
    "date": "2026-11-11",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/21/e7/b2/21e7b252-d7c1-8a79-9f5c-0cadfe04cf4a/mzaf_15659673551832976582.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/d7/b4/8a/d7b48a0b-d09e-b964-91dd-8f0f826250fd/cover.jpg/300x300bb.jpg"
  },
  "cezar-guna": {
    "title": "Ochi de panamera",
    "artist": "Cezar Guna",
    "date": "2026-08-21",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/e5/ad/22/e5ad22eb-d3f2-b841-ffe7-b9faba0372b5/mzaf_4573226464187110112.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/07/04/d0/0704d095-65d5-88c3-28d9-086a877f821f/cover.jpg/300x300bb.jpg"
  },
  "dj-project": {
    "title": "Pe pământ",
    "artist": "DJ Project & Francis On My Mind",
    "date": "2025-10-03",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/23/54/48/235448be-0a16-5dd9-65e4-189f15aac0d9/mzaf_6100633402114794368.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/3d/75/8b/3d758b9e-bba2-c169-c760-5d378498cb42/cover.jpg/300x300bb.jpg"
  },
  "domino": {
    "title": "De nu-mi dai iubirea ta",
    "artist": "DOMINO & Alina Eremia",
    "date": "2025-05-22",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/5d/bd/b6/5dbdb60d-d6fe-e2ed-8a42-cf0555053164/mzaf_9147623752234063812.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/1b/f4/08/1bf40881-0ace-a743-640b-48b068b5cc35/cover.jpg/300x300bb.jpg"
  },
  "em44": {
    "title": "Când timpul face paşi",
    "artist": "EMAA & ADI",
    "date": "2026-10-29",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/2b/40/6e/2b406e6a-5e3f-9800-39b0-cf75575437df/mzaf_12076682648158098204.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/10/60/99/1060992a-a11d-530f-1e5b-7d2bb58597bf/cover.jpg/300x300bb.jpg"
  },
  "erika-isac": {
    "title": "Îmi iau greșelile",
    "artist": "Erika Isac",
    "date": "2026-12-11",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/a1/3f/b9/a13fb9ee-3ede-b00f-2d4d-6faa1bfdb01f/mzaf_5367146105282479664.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/9a/20/27/9a20279a-de8e-9f48-ad28-f585b11f0abf/cover.jpg/300x300bb.jpg"
  },
  "eva-timush": {
    "title": "Prieteni de weekend",
    "artist": "Eva Timush",
    "date": "2026-08-13",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/4e/c5/3f/4ec53fd8-dcc4-4242-c5db-af2a9e73c63c/mzaf_13501339295366604004.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/2c/b8/24/2cb824b7-cfbf-96f2-d910-543815228986/cover.jpg/300x300bb.jpg"
  },
  "florianrus": {
    "title": "Ceruri Aurii",
    "artist": "Minelli & Florian Rus",
    "date": "2026-12-11",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/9e/82/96/9e82966d-1c96-9e86-5da7-df145b63cc8d/mzaf_16612992997361770754.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/61/8d/9a/618d9a15-ad37-1c46-c718-e759f07070c8/cover.jpg/300x300bb.jpg"
  },
  "gran-error": {
    "title": "Feel It in Your Body",
    "artist": "Gran Error & SICKOTOY",
    "date": "2026-08-21",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/78/68/19/786819ce-f355-2f75-819e-e0e196c0f14e/mzaf_12100300911965071200.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/d4/86/8c/d4868cf0-bdc6-0900-59e9-e2941c455155/cover.jpg/300x300bb.jpg"
  },
  "holy-molly": {
    "title": "ascunsă",
    "artist": "Holy Molly",
    "date": "2026-11-26",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/eb/09/b2/eb09b2b7-ed2c-79cd-4226-af1e5c93dc5e/mzaf_6325116356077543183.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/7d/6c/77/7d6c778f-3ffb-58b6-d0c4-2f568fefd097/cover.jpg/300x300bb.jpg"
  },
  "inna": {
    "title": "Morenito",
    "artist": "Inna",
    "date": "2026-06-19",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/29/8e/fd/298efd82-7c7e-495a-c324-d3cb3fa9c622/mzaf_3857661976152642942.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/3e/60/55/3e605534-1be8-9f90-8c50-217332af0c4d/cover.jpg/300x300bb.jpg"
  },
  "iraida": {
    "title": "Stele si flori",
    "artist": "IRAIDA",
    "date": "2026-08-28",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/9f/2a/96/9f2a968c-e49d-cb3f-215a-e925b9c42bfc/mzaf_5426441784009725059.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/83/08/dc/8308dcca-e095-9c43-e330-ece99b121184/cover.jpg/300x300bb.jpg"
  },
  "irina-rimes": {
    "title": "Picătura chinezească",
    "artist": "Irina Rimes",
    "date": "2026-11-12",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/82/fe/9f/82fe9f39-2854-197d-8c8d-f5ed85967162/mzaf_6456012253483795456.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/fc/fa/b8/fcfab8f7-3dcb-a726-f094-b3da726c2309/cover.jpg/300x300bb.jpg"
  },
  "killa-fonic": {
    "title": "JOEY JUNGLE PHONK",
    "artist": "Killa Fonic",
    "date": "2026-03-08",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/13/ed/af/13edafc7-a9b6-d9a1-1294-079a34632fd4/mzaf_11479188742598844269.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/e7/da/9d/e7da9d64-1026-2a4e-865c-615b8c551034/cover.jpg/300x300bb.jpg"
  },
  "majii": {
    "title": "Aici (Pop Version)",
    "artist": "Majii & Theo Rose",
    "date": "2024-12-11",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/84/09/dc/8409dc80-e023-8135-bb1d-0c4d0dc765b8/mzaf_10173155396629060063.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/70/e8/51/70e8515b-219e-8a41-baa6-6f7bc5e67f33/cover.jpg/300x300bb.jpg"
  },
  "minelli": {
    "title": "Full Option",
    "artist": "Minelli",
    "date": "2026-07-10",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/54/ed/ab/54edab4e-be86-5e8d-a4eb-1f6b010abfd8/mzaf_14556144552292807912.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/77/31/86/7731868a-2ded-8eab-dff2-3e82fff231b8/cover.jpg/300x300bb.jpg"
  },
  "noua-unspe": {
    "title": "PRINCESS",
    "artist": "NOUA UNSPE",
    "date": "2026-09-28",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/81/d0/4b/81d04bf4-3c99-2634-f676-6f764204cd3a/mzaf_12192513728661565135.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/e6/55/3a/e6553a07-066f-8d6e-7012-1c54fa714446/cover.jpg/300x300bb.jpg"
  },
  "randi": {
    "title": "Îmi place ploaia",
    "artist": "Eva Timush & RANDI",
    "date": "2025-02-14",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/19/d5/6c/19d56c12-e3ec-daea-de45-301570965b30/mzaf_4484224167297611917.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/66/58/4e/66584e9b-fc4d-44d1-d7a4-9839f1aaf9fe/cover.jpg/300x300bb.jpg"
  },
  "rares": {
    "title": "Ai tot ce ai nevoie",
    "artist": "rares",
    "date": "2026-11-04",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/2e/e9/ab/2ee9ab3d-8907-ac5f-de50-d920fa234b23/mzaf_2081527007404764491.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/30/a0/ae/30a0ae49-868b-6d49-056b-9fdb44e392eb/cover.jpg/300x300bb.jpg"
  },
  "sickotoy": {
    "title": "Nobody",
    "artist": "SICKOTOY & Alina Eremia",
    "date": "2026-10-08",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/63/80/b9/6380b93c-bebd-4223-2be6-812ed081ceac/mzaf_17030895021632251659.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/71/c8/03/71c803cf-3072-9fb5-0fe8-6e39206e7c4f/cover.jpg/300x300bb.jpg"
  },
  "spania-99": {
    "title": "Nimeni în lume",
    "artist": "Alessandra, Pepe & Spania '99",
    "date": "2026-03-06",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/64/30/6d/64306d16-2161-e178-175a-7b364a033f22/mzaf_5129088833939444054.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/2a/df/c3/2adfc337-0847-8aa0-9f50-f3ef6963732b/cover.jpg/300x300bb.jpg"
  },
  "stefania": {
    "title": "Atat de tare",
    "artist": "Stefania & Andrei Banuta",
    "date": "2026-08-26",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/4c/f0/2e/4cf02e8e-bfce-a107-4628-a4f2fefd68a6/mzaf_9795319726529924962.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/be/90/ac/be90acc3-cb38-1c93-9426-9cd8921222be/cover.jpg/300x300bb.jpg"
  },
  "the-motans": {
    "title": "Minunata lume nouă",
    "artist": "The Motans",
    "date": "2026-10-23",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/4f/b4/08/4fb408fc-b0df-3e7f-1016-74e18a6b06d9/mzaf_10745015708973256820.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/63/2b/40/632b402a-f8c0-182f-c852-2f89c38c6372/cover.jpg/300x300bb.jpg"
  },
  "vescan": {
    "title": "Omule, esti muritor",
    "artist": "MIRA & Vescan",
    "date": "2026-11-19",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/96/5f/af/965faf2a-c271-f4e3-cc1a-50259777bd8a/mzaf_15197975448411137894.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/cb/d4/c4/cbd4c413-5006-3548-f98a-42bd46a89ac2/859751293182_cover.jpg/300x300bb.jpg"
  },
  "yuka": {
    "title": "Cu tine vreau să îmbătrânesc",
    "artist": "Yuka & Andrei Ursu",
    "date": "2026-11-27",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/47/50/49/475049d1-9ad8-f938-dee8-6daef4ef0459/mzaf_5676019643818803341.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/1e/5b/87/1e5b87b0-677a-42b7-dc00-241bb1d47058/cover.jpg/300x300bb.jpg"
  },
  "zodier": {
    "title": "Sub părul blond roșcat (Live Bazar De Muzica)",
    "artist": "Zodier",
    "date": "2026-12-11",
    "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/19/82/31/19823189-e707-a2b1-2120-2889a021df9a/mzaf_709966523144542307.plus.aac.p.m4a",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/ab/76/03/ab760332-a0ed-5f93-7cd1-c4e4c7dcd6db/cover.jpg/300x300bb.jpg"
  }
};
