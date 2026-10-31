/* adhkar-data.js — Dhikri dhe duatë e përditshme.
 * Struktura: KATEGORITË -> artikuj { id, ar (arabisht), tr (transliterim), sq (kuptimi shqip), n (herë), src (burimi) }.
 * Imami mund të shtojë/ndryshojë lirisht — vetëm ruaj formatin. */
(function(global){
'use strict';

const AYATUL_KURSI_AR='اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ';
const AYATUL_KURSI_SQ='Allahu — nuk ka zot tjetër përveç Tij, i Gjalli, Mbajtësi i përjetshëm i çdo gjëje. Atë nuk e kap as kotja, as gjumi. Të Tijat janë ç’ka në qiej dhe ç’ka në tokë. Kush mund të ndërmjetësojë tek Ai pa lejen e Tij? Ai e di ç’ka para tyre dhe ç’ka pas tyre, ndërsa ata nuk përfshijnë asgjë nga dija e Tij, përveç asaj që Ai do. Kursija e Tij përfshin qiejt dhe tokën dhe ruajtja e tyre nuk e lodh. Ai është i Lartësuari, i Madhërishmi.';
const IKHLAS={ar:'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ',tr:'Kul huvallahu ehad. Allahus-samed. Lem jelid ve lem juled. Ve lem jekun lehu kufuven ehad.',sq:'Thuaj: Ai, Allahu, është Një. Allahu është i pavarur prej gjithçkaje. As s’ka lindur, as nuk është i lindur. Dhe askush nuk është i barabartë me Të.'};
const FALAQ={ar:'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ',tr:'Kul eudhu bi rabbil-felek. Min sherri ma halek. Ve min sherri gasikin idha vekab. Ve min sherrin-neffathati fil-ukad. Ve min sherri hasidin idha hased.',sq:'Thuaj: Kërkoj mbrojtje te Zoti i agimit, nga e keqja e asaj që ka krijuar, nga e keqja e natës kur ajo errëson, nga e keqja e atyre që fryjnë në nyje dhe nga e keqja e ziliqarit kur ai ka zili.'};
const NAS={ar:'قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ',tr:'Kul eudhu bi rabbin-nas. Melikin-nas. Ilahin-nas. Min sherril-vesvasil-hannas. El-ledhi juvesvisu fi sudurin-nas. Minel-xhinneti ven-nas.',sq:'Thuaj: Kërkoj mbrojtje te Zoti i njerëzve, Sunduesi i njerëzve, Zoti që adhurojnë njerëzit, nga e keqja e cytësit që fshihet, i cili pëshpërit në zemrat e njerëzve — qoftë nga xhinët apo nga njerëzit.'};

const CATEGORIES=[
  {
    id:'mengjes',title:'Dhikri i mëngjesit',sub:'Pas namazit të sabahut deri në lindje të diellit',icon:'sunrise',
    items:[
      {id:'m1',title:'Ajetul-Kursijj',ar:AYATUL_KURSI_AR,tr:'Allahu la ilahe il-la huvel-hajjul-kajjum…',sq:AYATUL_KURSI_SQ,n:1,src:'El-Bekare, 255 · Nesaiu'},
      {id:'m2',title:'Suretu El-Ihlas',ar:IKHLAS.ar,tr:IKHLAS.tr,sq:IKHLAS.sq,n:3,src:'Ebu Davudi, Tirmidhiu'},
      {id:'m3',title:'Suretu El-Felek',ar:FALAQ.ar,tr:FALAQ.tr,sq:FALAQ.sq,n:3,src:'Ebu Davudi, Tirmidhiu'},
      {id:'m4',title:'Suretu En-Nas',ar:NAS.ar,tr:NAS.tr,sq:NAS.sq,n:3,src:'Ebu Davudi, Tirmidhiu'},
      {id:'m5',title:'Asbahna',ar:'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ',tr:'Asbahna ve asbahal-mulku lil-lah, vel-hamdu lil-lah, la ilahe il-lall-llahu vahdehu la sherike leh, lehul-mulku ve lehul-hamdu ve huve ala kul-li shej’in kadir…',sq:'Gdhimë dhe gdhiu i gjithë pushteti i Allahut. Lavdërimi i takon Allahut. Nuk ka zot tjetër përveç Allahut, Një e të pashoq; i Tij është pushteti, i Tiji lavdërimi dhe Ai është i Plotfuqishëm për çdo gjë. Zoti im, të lus për të mirën e kësaj dite dhe të asaj që vjen pas saj, dhe kërkoj mbrojtje te Ti nga e keqja e kësaj dite dhe e asaj që vjen pas saj. Zoti im, më mbro nga përtacia dhe nga pleqëria e rëndë; më mbro nga dënimi në zjarr dhe nga dënimi në varr.',n:1,src:'Muslimi'},
      {id:'m6',title:'Allahumme bike asbahna',ar:'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ',tr:'Allahumme bike asbahna, ve bike emsejna, ve bike nahja, ve bike nemutu, ve ilejken-nushur.',sq:'O Allah, me Ty u gdhimë dhe me Ty u ngrysëm; me Ty jetojmë dhe me Ty vdesim, dhe tek Ti është ringjallja.',n:1,src:'Tirmidhiu'},
      {id:'m7',title:'Sejjidul-istigfar',ar:'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',tr:'Allahumme ente rabbi la ilahe il-la ente, halekteni ve ena abduke, ve ena ala ahdike ve va’dike mesteta’tu, eudhu bike min sherri ma sana’tu, ebu’u leke bi ni’metike alejje, ve ebu’u bi dhenbi fagfir li, fe innehu la jagfirudh-dhunube il-la ente.',sq:'O Allah, Ti je Zoti im, nuk ka zot tjetër përveç Teje. Ti më krijove dhe unë jam robi Yt; i përmbahem besës dhe premtimit ndaj Teje sa të mundem. Kërkoj mbrojtje te Ti nga e keqja e asaj që kam bërë. E pranoj mirësinë Tënde ndaj meje dhe e pranoj gjynahun tim, andaj më fal, sepse gjynahet nuk i fal askush përveç Teje.',n:1,src:'Buhariu'},
      {id:'m8',title:'Bismil-lahil-ledhi',ar:'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',tr:'Bismil-lahil-ledhi la jedurru me’asmihi shej’un fil-erdi ve la fis-sema’i ve huves-semi’ul-alim.',sq:'Me emrin e Allahut, me emrin e të Cilit asgjë nuk mund të dëmtojë, as në tokë e as në qiell. Ai është Dëgjuesi, i Gjithëdijshmi.',n:3,src:'Ebu Davudi, Tirmidhiu'},
      {id:'m9',title:'Radijtu bil-lahi',ar:'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا',tr:'Radijtu bil-lahi rabben, ve bil-islami dinen, ve bi Muhammedin ﷺ nebijjen.',sq:'Jam i kënaqur me Allahun si Zot, me Islamin si fe dhe me Muhammedin ﷺ si Pejgamber.',n:3,src:'Ebu Davudi, Tirmidhiu'},
      {id:'m10',title:'Hasbijall-llahu',ar:'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',tr:'Hasbijall-llahu la ilahe il-la huve, alejhi tevekkeltu ve huve rabbul-arshil-adhim.',sq:'Më mjafton Allahu; nuk ka zot tjetër përveç Tij. Tek Ai jam mbështetur dhe Ai është Zoti i Arshit të madh.',n:7,src:'Ebu Davudi'},
      {id:'m11',title:'Allahumme afini',ar:'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَٰهَ إِلَّا أَنْتَ',tr:'Allahumme afini fi bedeni, Allahumme afini fi sem’i, Allahumme afini fi basari, la ilahe il-la ente.',sq:'O Allah, më jep shëndet në trupin tim; o Allah, më jep shëndet në dëgjimin tim; o Allah, më jep shëndet në shikimin tim. Nuk ka zot tjetër përveç Teje.',n:3,src:'Ebu Davudi'},
      {id:'m12',title:'Subhanall-llahi ve bihamdihi',ar:'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',tr:'Subhanall-llahi ve bihamdihi.',sq:'I lartësuar është Allahu dhe me falënderim ndaj Tij.',n:100,src:'Muslimi'},
      {id:'m13',title:'Tehlili',ar:'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',tr:'La ilahe il-lall-llahu vahdehu la sherike leh, lehul-mulku ve lehul-hamdu ve huve ala kul-li shej’in kadir.',sq:'Nuk ka zot tjetër përveç Allahut, Një e të pashoq. I Tij është pushteti, i Tiji lavdërimi dhe Ai është i Plotfuqishëm për çdo gjë.',n:10,src:'Ahmedi'},
      {id:'m14',title:'Salavati',ar:'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ',tr:'Allahumme sal-li ve sel-lim ala nebijjina Muhammed.',sq:'O Allah, dërgo bekim dhe paqe mbi Pejgamberin tonë Muhammed.',n:10,src:'Taberaniu'}
    ]
  },
  {
    id:'mbremje',title:'Dhikri i mbrëmjes',sub:'Pas namazit të ikindisë deri në kohën e akshamit',icon:'sunset',
    items:[
      {id:'e1',title:'Ajetul-Kursijj',ar:AYATUL_KURSI_AR,tr:'Allahu la ilahe il-la huvel-hajjul-kajjum…',sq:AYATUL_KURSI_SQ,n:1,src:'El-Bekare, 255 · Nesaiu'},
      {id:'e2',title:'Suretu El-Ihlas',ar:IKHLAS.ar,tr:IKHLAS.tr,sq:IKHLAS.sq,n:3,src:'Ebu Davudi, Tirmidhiu'},
      {id:'e3',title:'Suretu El-Felek',ar:FALAQ.ar,tr:FALAQ.tr,sq:FALAQ.sq,n:3,src:'Ebu Davudi, Tirmidhiu'},
      {id:'e4',title:'Suretu En-Nas',ar:NAS.ar,tr:NAS.tr,sq:NAS.sq,n:3,src:'Ebu Davudi, Tirmidhiu'},
      {id:'e5',title:'Emsejna',ar:'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ',tr:'Emsejna ve emsel-mulku lil-lah, vel-hamdu lil-lah, la ilahe il-lall-llahu vahdehu la sherike leh…',sq:'U ngrysëm dhe u ngrys i gjithë pushteti i Allahut. Lavdërimi i takon Allahut. Nuk ka zot tjetër përveç Allahut, Një e të pashoq. Zoti im, të lus për të mirën e kësaj nate dhe të asaj që vjen pas saj, dhe kërkoj mbrojtje te Ti nga e keqja e saj dhe e asaj që vjen pas saj. Më mbro nga përtacia, nga pleqëria e rëndë, nga dënimi në zjarr dhe nga dënimi në varr.',n:1,src:'Muslimi'},
      {id:'e6',title:'Allahumme bike emsejna',ar:'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ',tr:'Allahumme bike emsejna, ve bike asbahna, ve bike nahja, ve bike nemutu, ve ilejkel-masir.',sq:'O Allah, me Ty u ngrysëm dhe me Ty u gdhimë; me Ty jetojmë dhe me Ty vdesim, dhe tek Ti është kthimi.',n:1,src:'Tirmidhiu'},
      {id:'e7',title:'Sejjidul-istigfar',ar:'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',tr:'Allahumme ente rabbi la ilahe il-la ente, halekteni ve ena abduke…',sq:'O Allah, Ti je Zoti im, nuk ka zot tjetër përveç Teje. Ti më krijove dhe unë jam robi Yt… andaj më fal, sepse gjynahet nuk i fal askush përveç Teje.',n:1,src:'Buhariu'},
      {id:'e8',title:'E’udhu bi kelimatil-lah',ar:'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',tr:'E’udhu bi kelimatil-lahit-tammati min sherri ma halek.',sq:'Kërkoj mbrojtje me fjalët e përsosura të Allahut nga e keqja e asaj që ka krijuar.',n:3,src:'Muslimi'},
      {id:'e9',title:'Bismil-lahil-ledhi',ar:'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',tr:'Bismil-lahil-ledhi la jedurru me’asmihi shej’un fil-erdi ve la fis-sema’i ve huves-semi’ul-alim.',sq:'Me emrin e Allahut, me emrin e të Cilit asgjë nuk mund të dëmtojë, as në tokë e as në qiell. Ai është Dëgjuesi, i Gjithëdijshmi.',n:3,src:'Ebu Davudi, Tirmidhiu'},
      {id:'e10',title:'Radijtu bil-lahi',ar:'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا',tr:'Radijtu bil-lahi rabben, ve bil-islami dinen, ve bi Muhammedin ﷺ nebijjen.',sq:'Jam i kënaqur me Allahun si Zot, me Islamin si fe dhe me Muhammedin ﷺ si Pejgamber.',n:3,src:'Ebu Davudi, Tirmidhiu'},
      {id:'e11',title:'Hasbijall-llahu',ar:'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',tr:'Hasbijall-llahu la ilahe il-la huve, alejhi tevekkeltu ve huve rabbul-arshil-adhim.',sq:'Më mjafton Allahu; nuk ka zot tjetër përveç Tij. Tek Ai jam mbështetur dhe Ai është Zoti i Arshit të madh.',n:7,src:'Ebu Davudi'},
      {id:'e12',title:'Subhanall-llahi ve bihamdihi',ar:'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',tr:'Subhanall-llahi ve bihamdihi.',sq:'I lartësuar është Allahu dhe me falënderim ndaj Tij.',n:100,src:'Muslimi'},
      {id:'e13',title:'Salavati',ar:'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ',tr:'Allahumme sal-li ve sel-lim ala nebijjina Muhammed.',sq:'O Allah, dërgo bekim dhe paqe mbi Pejgamberin tonë Muhammed.',n:10,src:'Taberaniu'}
    ]
  },
  {
    id:'pasnamazit',title:'Pas namazit',sub:'Tesbihatet pas çdo namazi farz',icon:'prayer',
    items:[
      {id:'p1',title:'Istigfari',ar:'أَسْتَغْفِرُ اللَّهَ',tr:'Estagfirull-llah.',sq:'Kërkoj falje nga Allahu.',n:3,src:'Muslimi'},
      {id:'p2',title:'Allahumme entes-selam',ar:'اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',tr:'Allahumme entes-selamu ve minkes-selam, tebarekte ja dhel-xhelali vel-ikram.',sq:'O Allah, Ti je Paqja dhe prej Teje vjen paqja. I bekuar je Ti, o Zot i madhërisë dhe i bujarisë.',n:1,src:'Muslimi'},
      {id:'p3',title:'Ajetul-Kursijj',ar:AYATUL_KURSI_AR,tr:'Allahu la ilahe il-la huvel-hajjul-kajjum…',sq:AYATUL_KURSI_SQ,n:1,src:'Nesaiu'},
      {id:'p4',title:'Subhanall-llah',ar:'سُبْحَانَ اللَّهِ',tr:'Subhanall-llah.',sq:'I lartësuar është Allahu.',n:33,src:'Muslimi'},
      {id:'p5',title:'Elhamdu lil-lah',ar:'الْحَمْدُ لِلَّهِ',tr:'Elhamdu lil-lah.',sq:'Falënderimi i takon Allahut.',n:33,src:'Muslimi'},
      {id:'p6',title:'Allahu ekber',ar:'اللَّهُ أَكْبَرُ',tr:'Allahu ekber.',sq:'Allahu është më i Madhi.',n:33,src:'Muslimi'},
      {id:'p7',title:'Tehlili',ar:'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',tr:'La ilahe il-lall-llahu vahdehu la sherike leh, lehul-mulku ve lehul-hamdu ve huve ala kul-li shej’in kadir.',sq:'Nuk ka zot tjetër përveç Allahut, Një e të pashoq. I Tij është pushteti, i Tiji lavdërimi dhe Ai është i Plotfuqishëm për çdo gjë.',n:1,src:'Muslimi'},
      {id:'p8',title:'Allahumme e’inni',ar:'اللَّهُمَّ أَعِنِّي عَلَىٰ ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ',tr:'Allahumme e’inni ala dhikrike ve shukrike ve husni ibadetik.',sq:'O Allah, më ndihmo që të të përmend, të të falënderoj dhe të të adhuroj në mënyrën më të mirë.',n:1,src:'Ebu Davudi, Nesaiu'}
    ]
  },
  {
    id:'gjumi',title:'Para gjumit',sub:'Dhikri para se të flesh',icon:'moon',
    items:[
      {id:'g1',title:'Bismikall-llahumme',ar:'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',tr:'Bismikall-llahumme emutu ve ahja.',sq:'Me emrin Tënd, o Allah, vdes dhe ngjallem.',n:1,src:'Buhariu'},
      {id:'g2',title:'Ajetul-Kursijj',ar:AYATUL_KURSI_AR,tr:'Allahu la ilahe il-la huvel-hajjul-kajjum…',sq:AYATUL_KURSI_SQ,n:1,src:'Buhariu'},
      {id:'g3',title:'Ihlas, Felek, Nas',ar:IKHLAS.ar+' ۝ '+FALAQ.ar+' ۝ '+NAS.ar,tr:'Lexohen të tria suret, fryhet në duar dhe fërkohet trupi.',sq:'Pejgamberi ﷺ i lexonte këto tri sure çdo natë para gjumit.',n:3,src:'Buhariu'},
      {id:'g4',title:'Subhanall-llah',ar:'سُبْحَانَ اللَّهِ',tr:'Subhanall-llah.',sq:'I lartësuar është Allahu.',n:33,src:'Buhariu, Muslimi'},
      {id:'g5',title:'Elhamdu lil-lah',ar:'الْحَمْدُ لِلَّهِ',tr:'Elhamdu lil-lah.',sq:'Falënderimi i takon Allahut.',n:33,src:'Buhariu, Muslimi'},
      {id:'g6',title:'Allahu ekber',ar:'اللَّهُ أَكْبَرُ',tr:'Allahu ekber.',sq:'Allahu është më i Madhi.',n:34,src:'Buhariu, Muslimi'}
    ]
  },
  {
    id:'dua',title:'Dua të përditshme',sub:'Për çdo rast të ditës',icon:'hands',
    items:[
      {id:'d1',title:'Kur zgjohesh',ar:'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',tr:'Elhamdu lil-lahil-ledhi ahjana ba’de ma ematena ve ilejhin-nushur.',sq:'Falënderimi i takon Allahut që na ngjalli pasi na kishte vdekur (në gjumë), dhe tek Ai është ringjallja.',n:1,src:'Buhariu'},
      {id:'d2',title:'Para ngrënies',ar:'بِسْمِ اللَّهِ',tr:'Bismil-lah. (Nëse harron: Bismil-lahi evvelehu ve ahirehu.)',sq:'Me emrin e Allahut.',n:1,src:'Ebu Davudi, Tirmidhiu'},
      {id:'d3',title:'Pas ngrënies',ar:'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَٰذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ',tr:'Elhamdu lil-lahil-ledhi et’ameni hadha ve rezekanihi min gajri havlin minni ve la kuvveh.',sq:'Falënderimi i takon Allahut që më ushqeu me këtë dhe ma dhuroi pa ndonjë fuqi e mundësi timen.',n:1,src:'Ebu Davudi, Tirmidhiu'},
      {id:'d4',title:'Kur del nga shtëpia',ar:'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',tr:'Bismil-lahi, tevekkeltu alall-llahi, ve la havle ve la kuvvete il-la bil-lah.',sq:'Me emrin e Allahut; tek Allahu jam mbështetur. Nuk ka fuqi e as forcë përveçse me Allahun.',n:1,src:'Ebu Davudi, Tirmidhiu'},
      {id:'d5',title:'Kur hyn në xhami',ar:'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',tr:'Allahummeftah li ebvabe rahmetik.',sq:'O Allah, m’i hap dyert e mëshirës Sate.',n:1,src:'Muslimi'},
      {id:'d6',title:'Kur del nga xhamia',ar:'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',tr:'Allahumme inni es’eluke min fadlik.',sq:'O Allah, të lutem për mirësinë Tënde.',n:1,src:'Muslimi'},
      {id:'d7',title:'Pas ezanit',ar:'اللَّهُمَّ رَبَّ هَٰذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ',tr:'Allahumme rabbe hadhihid-da’vetit-tammeh, ves-salatil-kaimeh, ati Muhammedenil-vesilete vel-fadileh, veb’ath-hu makamen mahmudenil-ledhi va’adteh.',sq:'O Allah, Zot i kësaj thirrjeje të përsosur dhe i namazit që do të falet, jepja Muhammedit vendin e afërt dhe vlerën e veçantë, dhe ngrije në pozitën e lavdëruar që ia ke premtuar.',n:1,src:'Buhariu'},
      {id:'d8',title:'Kur udhëton',ar:'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَىٰ رَبِّنَا لَمُنْقَلِبُونَ',tr:'Subhanel-ledhi sehhare lena hadha ve ma kunna lehu mukrinin, ve inna ila rabbina le munkalibun.',sq:'I lartësuar është Ai që na e nënshtroi këtë, ndërsa ne nuk do të ishim në gjendje ta bënim vetë; dhe ne, me siguri, tek Zoti ynë do të kthehemi.',n:1,src:'Ez-Zuhruf, 13–14'},
      {id:'d9',title:'Rabbena atina',ar:'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',tr:'Rabbena atina fid-dunja haseneten ve fil-ahireti haseneten ve kina adhaben-nar.',sq:'Zoti ynë, na jep të mira në këtë botë dhe të mira në botën tjetër, dhe na ruaj nga dënimi i zjarrit.',n:1,src:'El-Bekare, 201'},
      {id:'d10',title:'Për prindërit',ar:'رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',tr:'Rabbirhamhuma kema rabbejani sagira.',sq:'Zoti im, mëshiroji ata të dy, ashtu siç më rritën mua kur isha i vogël.',n:1,src:'El-Isra, 24'},
      {id:'d11',title:'Në iftar',ar:'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ',tr:'Dhehebedh-dhame’u vebtel-letil-uruku ve thebetel-exhru in sha Allah.',sq:'Etja shkoi, damarët u njomën dhe shpërblimi u sigurua, nëse do Allahu.',n:1,src:'Ebu Davudi'},
      {id:'d12',title:'Kur të zë hidhërimi',ar:'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ',tr:'E’udhu bil-lahi mines-shejtanir-rexhim.',sq:'Kërkoj mbrojtje te Allahu nga shejtani i mallkuar.',n:1,src:'Buhariu, Muslimi'}
    ]
  }
];

/* Dhikret për tesbihun digjital */
const TESBIH=[
  {ar:'سُبْحَانَ اللَّهِ',tr:'Subhanall-llah',sq:'I lartësuar është Allahu',target:33},
  {ar:'الْحَمْدُ لِلَّهِ',tr:'Elhamdu lil-lah',sq:'Falënderimi i takon Allahut',target:33},
  {ar:'اللَّهُ أَكْبَرُ',tr:'Allahu ekber',sq:'Allahu është më i Madhi',target:33},
  {ar:'لَا إِلَٰهَ إِلَّا اللَّهُ',tr:'La ilahe il-lall-llah',sq:'Nuk ka zot tjetër përveç Allahut',target:100},
  {ar:'أَسْتَغْفِرُ اللَّهَ',tr:'Estagfirull-llah',sq:'Kërkoj falje nga Allahu',target:100},
  {ar:'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',tr:'Subhanall-llahi ve bihamdihi',sq:'I lartësuar është Allahu dhe me falënderim ndaj Tij',target:100},
  {ar:'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ',tr:'Allahumme sal-li ala Muhammed',sq:'O Allah, dërgo bekim mbi Muhammedin',target:100},
  {ar:'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',tr:'La havle ve la kuvvete il-la bil-lah',sq:'Nuk ka fuqi e as forcë përveçse me Allahun',target:33}
];

global.XR_Adhkar={CATEGORIES:CATEGORIES,TESBIH:TESBIH};
})(window);
