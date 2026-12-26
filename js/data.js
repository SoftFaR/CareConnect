/* Static dummy data. All people and organisations are fictional. */
(function () {
  const CC = (window.CC = window.CC || {});
  const D = (CC.data = {});

  D.days = [['mon','Mon'],['tue','Tue'],['wed','Wed'],['thu','Thu'],['fri','Fri'],['sat','Sat'],['sun','Sun']];
  D.shifts = [
    ['morning','Morning','06:00–12:00','07:00'],
    ['afternoon','Afternoon','12:00–18:00','13:00'],
    ['evening','Evening','18:00–22:00','18:00'],
    ['night','Overnight','22:00–06:00','22:00']
  ];
  D.languages = ['Indonesian','English','Javanese','Sundanese','Mandarin','Arabic'];
  D.areas = [
    ['tebet','Tebet'],['kebayoran','Kebayoran Baru'],['menteng','Menteng'],['kelapa-gading','Kelapa Gading'],
    ['cilandak','Cilandak'],['pasar-minggu','Pasar Minggu'],['cengkareng','Cengkareng'],['depok','Depok'],
    ['bsd','BSD, South Tangerang'],['bekasi','Bekasi']
  ];

  D.needs = [
    ['mobility','Mobility and transfers','accessibility'],
    ['medication','Medication reminders','pill'],
    ['meals','Meal preparation and feeding','utensils'],
    ['hygiene','Personal hygiene support','bath'],
    ['dementia','Dementia and memory care','brain'],
    ['nursing','Basic nursing (wounds, vitals)','stethoscope'],
    ['companion','Companionship and conversation','messages-square'],
    ['night','Overnight care','moon'],
    ['childdev','Child routines and homework','book-open'],
    ['infant','Infant care','baby'],
    ['special','Special needs support','puzzle'],
    ['behav','Behavioural and emotional support','heart-pulse'],
    ['rehab','Exercise and rehab assistance','dumbbell'],
    ['housework','Light housekeeping','house'],
    ['transport','Escort to appointments','car']
  ];
  D.need = (id) => (D.needs.find((n) => n[0] === id) || [id, id])[1];

  D.categories = [
    { id:'elderly', name:'Elderly care', icon:'hand-heart', active:true, blurb:'Daily living support, safety and dignity for older adults at home.', needs:['mobility','medication','meals','hygiene','dementia','night','companion','transport'] },
    { id:'child', name:'Child care', icon:'baby', active:true, blurb:'Reliable routines, play and learning for infants and school-age children.', needs:['infant','childdev','meals','behav','housework','transport'] },
    { id:'special', name:'Special needs support', icon:'puzzle', active:true, blurb:'Patient, trained support for children and adults with additional needs.', needs:['special','behav','mobility','hygiene','meals','medication','childdev'] },
    { id:'recovery', name:'Post-hospital recovery', icon:'stethoscope', active:true, blurb:'A steady hand after surgery or illness: rehab, wound care and follow-up visits.', needs:['nursing','rehab','medication','mobility','meals','hygiene','transport','night'] },
    { id:'companion', name:'Companionship and daily help', icon:'coffee', active:true, blurb:'Company, conversation and light help for people who live alone.', needs:['companion','meals','housework','transport','medication','mobility'] }
  ];

  const A = (days, shifts) => { const o = {}; days.split(',').forEach((d) => (o[d] = shifts.split(','))); return o; };
  const merge = (...x) => Object.assign({}, ...x);
  const V = (i, b, c, r) => ({ identity:i, background:b, certificate:c, references:r });

  D.caregivers = [
    { id:'cg-01', name:'Siti Rahayu', tone:1, headline:'Dementia-trained caregiver with 11 years in elderly home care',
      bio:'I started as a nurse aide at a community clinic and moved into home care because I wanted to know my clients properly. I specialise in memory loss: calm routines, familiar objects and a lot of patience.',
      categories:['elderly'], skills:['dementia','medication','hygiene','meals','companion','night'], languages:['Indonesian','Javanese'], areas:['tebet','pasar-minggu','kebayoran'],
      rate:85000, exp:11, rating:4.9, reviews:41, accuracy:93,
      availability:merge(A('mon,tue,wed,thu,fri','morning,afternoon'), A('sat','morning')),
      verification:V('verified','verified','verified','verified'), status:'active',
      passport:{ style:'Calm, structured and gentle. I keep a predictable day and use cues the person already knows.',
        communication:'Short daily voice note to the family, written report every visit, immediate call for anything unusual.',
        routine:['Morning orientation and breakfast together','Medication reminders on the family’s schedule','Afternoon activity such as photo albums or music'],
        boundaries:['I do not administer injections','I do not give medication that is not on the written plan'],
        certs:[['Dementia Care Fundamentals','Indonesian Geriatric Care Association',2021],['First Aid & CPR','Red Cross Indonesia',2025]],
        refs:[['Family of a client, Tebet','Mama became less anxious within two weeks. Siti remembered every small preference.']] },
      reviewsList:[['A. Hartanti',5,'Patient with my mother when she was confused. Reports were always clear.',20],['R. Lim',5,'Punctual and warm. We felt safe leaving Mom with her.',64]] },

    { id:'cg-02', name:'Ratna Wulandari', tone:2, headline:'Mobility and medication support for older adults, 7 years of home care',
      bio:'I work with older adults who want to stay at home safely. I am comfortable with transfers, walkers and wheelchairs, and I keep careful medication records.',
      categories:['elderly','recovery'], skills:['mobility','medication','meals','hygiene','dementia','companion','transport','rehab'], languages:['Indonesian','English','Sundanese'], areas:['tebet','menteng','kebayoran'],
      rate:90000, exp:7, rating:4.8, reviews:33, accuracy:90,
      availability:merge(A('mon,tue,wed,thu,fri','morning,afternoon'), A('sat','morning,afternoon')),
      verification:V('verified','verified','verified','verified'), status:'active',
      passport:{ style:'Encouraging and practical. I help people do things themselves, not for them, as long as it is safe.',
        communication:'Daily written report, weekly summary call, and a photo of the medication log when asked.',
        routine:['Safe morning transfer and hygiene routine','Meals and fluids tracked in the daily report','Gentle walking and stretching from the physio plan'],
        boundaries:['I follow the physiotherapist’s plan and do not change exercises','I do not handle financial matters for clients'],
        certs:[['Elderly Care Assistant','LPK Sehat Mandiri',2019],['Safe Patient Handling','Jakarta Health Training',2024]],
        refs:[['Family of a client, Menteng','Ratna noticed my father’s swelling early and told us the same day. That mattered.']] },
      reviewsList:[['D. Kusuma',5,'Very organised with medication and transfers.',12],['H. Tanoto',4,'Reliable. Wished for a bit more flexibility on Sundays.',45]] },

    { id:'cg-03', name:'Budi Santoso', tone:3, headline:'Post-surgery recovery assistant, former hospital nurse aide',
      bio:'Eight years on hospital wards before moving to home recovery care. I help families through the first weeks after discharge, when most worries appear.',
      categories:['recovery','elderly'], skills:['nursing','rehab','medication','mobility','hygiene','night','transport'], languages:['Indonesian','English'], areas:['kelapa-gading','menteng','bekasi'],
      rate:110000, exp:8, rating:4.7, reviews:27, accuracy:88,
      availability:merge(A('mon,tue,wed,thu,fri,sat,sun','afternoon,evening,night')),
      verification:V('verified','verified','verified','verified'), status:'active',
      passport:{ style:'Methodical and reassuring. I explain what I am doing so the person never feels handled.',
        communication:'Written shift handover, vitals log, and a direct phone line to the family during active care.',
        routine:['Vitals and wound check at the start of shift','Assisted exercises from the discharge plan','Evening routine and overnight monitoring'],
        boundaries:['I do not change dressings that the surgeon marked for clinic-only care','I call the family and the clinic if vitals fall outside the plan'],
        certs:[['Nurse Aide Certificate','RS Cipta Husada Training Unit',2018],['Basic Life Support','Indonesian Heart Association',2025]],
        refs:[['Family of a client, Kelapa Gading','After my mother’s hip surgery, Budi gave us confidence. Calm and exact.']] },
      reviewsList:[['M. Salim',5,'Excellent after surgery care.',30],['T. Gunawan',4,'Very competent. Overnight shifts were smooth.',88]] },

    { id:'cg-04', name:'Ayu Pramesti', tone:4, headline:'Infant and toddler caregiver, early childhood education graduate',
      bio:'I love the early years. I follow each family’s routines for sleep and feeding, and I keep play simple and developmentally useful.',
      categories:['child'], skills:['infant','childdev','meals','housework','behav'], languages:['Indonesian','English'], areas:['cilandak','kebayoran','bsd'],
      rate:75000, exp:5, rating:4.8, reviews:38, accuracy:91,
      availability:merge(A('mon,tue,wed,thu,fri','morning,afternoon,evening')),
      verification:V('verified','verified','verified','verified'), status:'active',
      passport:{ style:'Warm and playful, but firm about routines. Children settle quickly when the day is predictable.',
        communication:'Photo and note after each nap and meal, and a daily summary in the evening.',
        routine:['Feeding and nap schedule as the parents set it','Play based learning: reading, sensory play, outdoor time','Tidy-up and a short handover to parents'],
        boundaries:['I follow the paediatrician’s feeding and medication guidance only','I do not take children out of the home without prior agreement'],
        certs:[['Early Childhood Education Diploma','Universitas Negeri Jakarta',2021],['Infant First Aid','Red Cross Indonesia',2025]],
        refs:[['Parent, Cilandak','Our son loved her. She made the handover at 5pm effortless.']] },
      reviewsList:[['N. Pratama',5,'Our toddler adores her.',9],['S. Wijaya',5,'Thoughtful and so organised.',51]] },

    { id:'cg-05', name:'Maya Kusuma', tone:5, headline:'Companion caregiver for older adults, 9 years’ experience',
      bio:'I believe good care starts with good company. I enjoy cooking, gardening and long conversations, and I help families who want their parent to feel less alone.',
      categories:['elderly','companion'], skills:['companion','meals','mobility','medication','housework','transport'], languages:['Indonesian','Javanese','English'], areas:['tebet','pasar-minggu','depok'],
      rate:70000, exp:9, rating:4.9, reviews:36, accuracy:92,
      availability:merge(A('mon,tue,wed,thu,fri,sat','morning,afternoon')),
      verification:V('verified','verified','verified','verified'), status:'active',
      passport:{ style:'Sociable and unhurried. I follow the person’s rhythm and bring small joys into the day.',
        communication:'Friendly WhatsApp-style update twice a day in the report, longer call on Fridays.',
        routine:['Morning tea and light exercise','Shared meal preparation','Afternoon outing or hobby time'],
        boundaries:['I do not provide nursing procedures','I do not take over finances or legal matters'],
        certs:[['Companion Care Basics','LPK Teman Senja',2018],['First Aid & CPR','Red Cross Indonesia',2024]],
        refs:[['Family of a client, Depok','Mom actually looked forward to mornings. That says it all.']] },
      reviewsList:[['E. Santoso',5,'Beautiful with older people.',25],['I. Budiman',5,'A true companion.',70]] },

    { id:'cg-06', name:'Rina Hartati', tone:1, headline:'Special needs support specialist for children and young adults',
      bio:'Trained in applied behaviour support and sensory-friendly routines. I work closely with therapists and parents so that strategies are the same at home and at therapy.',
      categories:['special','child'], skills:['special','behav','childdev','meals','hygiene','medication'], languages:['Indonesian','English'], areas:['kebayoran','cilandak','bsd'],
      rate:105000, exp:6, rating:4.9, reviews:22, accuracy:94,
      availability:merge(A('mon,tue,wed,thu,fri','afternoon,evening'), A('sat','morning,afternoon')),
      verification:V('verified','verified','verified','verified'), status:'active',
      passport:{ style:'Patient, observant and consistent. I notice triggers early and reduce them before they escalate.',
        communication:'Structured session note aligned to the therapist’s goals, shared after every visit.',
        routine:['Visual schedule and transition cues','Sensory breaks and calm-down plan','Skill practice from the therapist’s plan'],
        boundaries:['I follow the therapy plan and do not introduce new methods without the therapist','I do not use restraint of any kind'],
        certs:[['Special Education Support Certificate','Yayasan Cahaya Inklusi',2020],['Positive Behaviour Support','Jakarta Child Development Centre',2023]],
        refs:[['Parent, Kebayoran','She learned our son’s signals faster than anyone. We finally had calm afternoons.']] },
      reviewsList:[['L. Chandra',5,'Understands our daughter’s needs.',15]] },

    { id:'cg-07', name:'Dimas Prakoso', tone:3, headline:'Rehab and mobility assistant, physiotherapy aide',
      bio:'I support people in regaining movement after stroke or injury, working alongside their physiotherapist, and I escort them safely to appointments.',
      categories:['recovery','elderly'], skills:['rehab','mobility','transport','medication','hygiene','nursing'], languages:['Indonesian','English'], areas:['cengkareng','kelapa-gading','menteng'],
      rate:100000, exp:6, rating:4.5, reviews:19, accuracy:84,
      availability:merge(A('mon,wed,fri','morning,afternoon'), A('sat,sun','morning')),
      verification:V('verified','verified','verified','verified'), status:'active',
      passport:{ style:'Motivating and clear. Small goals every week and celebrating them.',
        communication:'Exercise log after each visit with a short note on pain, effort and progress.',
        routine:['Warm-up and prescribed exercises','Assisted walking practice','Appointment escort and pickup of prescriptions'],
        boundaries:['I only perform exercises prescribed by the physiotherapist','I stop and contact the family if pain increases'],
        certs:[['Physiotherapy Aide Certificate','Politeknik Kesehatan Jakarta',2020],['Safe Patient Handling','Jakarta Health Training',2024]],
        refs:[['Family of a client, Menteng','Dad is walking with a cane again. Dimas was patient and exact.']] },
      reviewsList:[['G. Handoko',5,'Great rehab support.',34],['P. Lie',3,'Good care but arrived late a few times.',58]] },

    { id:'cg-08', name:'Lestari Putri', tone:2, headline:'After-school caregiver and learning support for children 6–12',
      bio:'I help children with homework, reading and routines in the hours between school and dinner, and I keep a calm home.',
      categories:['child','special'], skills:['childdev','meals','behav','special','housework','transport'], languages:['Indonesian','English','Sundanese'], areas:['depok','pasar-minggu','cilandak'],
      rate:65000, exp:4, rating:4.6, reviews:17, accuracy:86,
      availability:merge(A('mon,tue,wed,thu,fri','afternoon,evening')),
      verification:V('verified','verified','verified','pending'), status:'active',
      passport:{ style:'Encouraging and structured. Homework first, then play.',
        communication:'Daily note on homework, mood and meals. Weekly call with parents.',
        routine:['School pickup and snack','Homework hour with reading practice','Dinner prep and quiet play'],
        boundaries:['I do not provide medical care','I do not accompany children on motorbikes'],
        certs:[['Child Learning Support Certificate','Rumah Belajar Nusantara',2022]],
        refs:[['Parent, Depok','Our daughter’s reading improved a lot in two months.']] },
      reviewsList:[['K. Surya',5,'Our kids look forward to her.',17]] },

    { id:'cg-09', name:'Yohanes Wijaya', tone:4, headline:'Overnight caregiver for older adults and post-recovery clients',
      bio:'I stay awake so families can sleep. I am calm in the night, careful with falls, and used to light, regular check-ins.',
      categories:['elderly','recovery'], skills:['night','mobility','medication','hygiene','nursing','dementia'], languages:['Indonesian','English','Mandarin'], areas:['kelapa-gading','menteng','bekasi'],
      rate:120000, exp:10, rating:4.8, reviews:29, accuracy:89,
      availability:merge(A('mon,tue,wed,thu,fri,sat,sun','evening,night')),
      verification:V('verified','verified','verified','verified'), status:'active',
      passport:{ style:'Quiet and attentive. I notice small changes and write them down.',
        communication:'Overnight log with timestamps, morning handover note, and a call if something is wrong.',
        routine:['Evening routine and medication reminders','Scheduled night checks and safe toilet assistance','Morning handover to the family'],
        boundaries:['I do not leave a client alone during a shift','I wake the family if there is a fall or sudden change'],
        certs:[['Night Care Specialist','Jakarta Home Care Academy',2020],['Basic Life Support','Indonesian Heart Association',2025]],
        refs:[['Family of a client, Kelapa Gading','Our nights are peaceful again.']] },
      reviewsList:[['R. Halim',5,'We finally slept through the night.',22]] },

    { id:'cg-10', name:'Nur Aini', tone:5, headline:'Companion and daily help for people living alone',
      bio:'New to the platform. Six years of informal care for neighbours and family, and now completing certification.',
      categories:['companion','elderly'], skills:['companion','meals','housework','transport','mobility'], languages:['Indonesian','Javanese'], areas:['depok','pasar-minggu','tebet'],
      rate:55000, exp:6, rating:0, reviews:0, accuracy:0,
      availability:merge(A('mon,tue,wed,thu,fri,sat','morning,afternoon')),
      verification:V('verified','pending','pending','none'), status:'active',
      passport:{ style:'Friendly and practical. I help with what the day needs.',
        communication:'Short note at the end of every visit.',
        routine:['Morning check-in and breakfast','Errands and light housekeeping','Afternoon conversation or walk'],
        boundaries:['No medical tasks until certification is complete'],
        certs:[],
        refs:[] },
      reviewsList:[] }
  ];

  D.seedUsers = [
    ['u-seeker-1','Dewi Anggraini','seeker','dewi.anggraini@example.com'],
    ['u-seeker-2','Hendra Tanoto','seeker','hendra.t@example.com'],
    ['u-seeker-3','Maria Gunawan','seeker','maria.g@example.com'],
    ['u-seeker-4','Rudi Hartono','seeker','rudi.h@example.com'],
    ['u-seeker-5','Putri Lestari','seeker','putri.l@example.com'],
    ['u-admin-1','Care Team Admin','admin','admin@careconnect.example']
  ];
})();
