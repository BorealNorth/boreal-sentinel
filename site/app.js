'use strict';
const T={en:{name:'Boreal Sentinel',title:'Boreal Sentinel | Is it down? Canadian service status',by:'Built by ',contactH:'Work with us',contactP:'Collaboration, sponsorship, media, or a mistake to report. The form is hosted by Google.',contactB:'Open the contact form',tag:'Independent watch on Canada’s critical services',other:'Français',
 
 good:'No major outages found',things:n=>n>1?n+' things to know right now':'1 thing to know right now',unsure:'We could not check everything',
 stale:'We are having trouble updating. We are working on it, and this page keeps trying. Old results are hidden, so please use the official pages for now.',late:'We are having trouble updating. We are working on it, and this page keeps trying. What you see may be out of date.',partial:'Some checks did not work this time. We will try them again at the next update.',fail:'Status could not be loaded. Please try again later.',ago:n=>n<1?'Updated just now':'Updated '+(n<60?n+' min':Math.floor(n/60)+' h '+n%60+' min')+' ago',next:x=>'Next update in about '+x,due:'Next update due any moment',trouble:'Update delayed',
 k:['services up','customers without power (BC, Ontario, Quebec, Nova Scotia)','federal cyber messages, last 45 days','reported incidents, last 14 days'],
 nav:[['act','Get help'],['board','Status board'],['exp','Cyber Watch'],['m','Map'],['gov','Government messages'],['inc','Incidents'],['learn','Learn'],['contact','Contact']],
 boardH:'Status board',boardP:'Every light is a service. Open a group, or search for a name.',netH:'Internet in Canada',netUp:n=>'All '+n+' big providers are up.',netP:'Shows large internet outages. Cell service and local problems may not appear.',net:{up:'Its internet network is working normally.',problem:'Part of its internet network is not answering. Some customers may be offline.',down:'A large part of its internet network is not answering.',unknown:'We could not check its internet network this time.'},netLead:{problem:'part of its internet network is out',down:'large internet outage'},find:'Search: bank, airline, city, app…',where:'Based in',loc:{'':'Everywhere',CA:'Canada',US:'USA',X:'Other'},from:{CA:'Canada',US:'USA',AU:'Australia'},
 g:{cloud:'Cloud',work:'Work tools and AI',canada:'Canadian tech',finance:'Banks and payments',ict:'Phone and internet',energy:'Energy',government:'Government',transport:'Travel and shipping',food:'Food',health:'Health',safety:'Public safety',city:'City power, gas, water'},
 s:{up:'Up',problem:'Problem',down:'Down',unknown:'Not checked'},upOf:(a,b)=>a+' of '+b+' up',attn:'Needs attention',calm:'Nothing is down right now.',none:'No service matches.',minor:'minor issue',close:'Close',official:'Open official page',dc:'Data centres in Canada: ',reported:'Reported by the company:',noRep:'The company reports no problem.',site:'Its website answers.',siteDown:'Its website stopped answering our checks.',siteUnk:'We could not reach it on the last check. That does not mean it is down.',fixed:n=>n+(n>1?' problems':' problem')+' fixed in the last 7 days',
 more:'Show more',less:'Show less',mapH:'Power, gas and water by city',mapP:'Pick a province, then a city.',allCan:'All of Canada',key:['Normal','Worth watching','Major problem','Not checked'],power:'Electricity',gas:'Natural gas',water:'Water',noGas:'No gas utility listed',allP:'Canada at a glance',pickP:'Choose a place on the map or in the list.',
 out:n=>n+' customers without power',only:' (Hydro One only)',zoom:'Zoom to the south',zoomOut:'Whole province',noCount:'No live power count here.',outMap:'Outage map',advis:'Official water advisories',askW:'For boil water notices, check your city.',inNews:'In the news',fn:'First Nations water advisories',
 govH:'Government messages',govP:'Every recent federal announcement we find about cyber security, from all departments, plus the Cyber Centre’s guidance.',pin:'Start here',
 emH:'Emergency alerts to the public',emNone:'✓ No active non-weather alerts found.',emP:'From Alert Ready, the system that sends alerts to phones, TV and radio. Weather alerts are left out.',until:'Area: ',
 incH:'Reported incidents',incP:'News headlines about hacks and outages at critical services, picked automatically. A headline is a report, not a confirmed status.',noInc:'Nothing recent found.',cant:'This source could not be loaded.',kinds:{cyber:'Cyber',power:'Power',gas:'Gas',water:'Water',telecom:'Telecom'},
 actH:'What to do',helpH:'Need help right now?',helpP:'Pick what is happening. If someone is in danger, call 911.',print:'Print these steps',learnH:'Learn to stay safe online',learnP:'Spot scams, protect your information and use AI safely. Five one-minute lessons.',learnB:'Start learning',
 help:{locked:['My files are locked and someone wants money',['Disconnect it. Turn off Wi-Fi and unplug the network cable. If you can’t, turn the device off. Stop using it.','Don’t rush to pay. Paying does not mean you get your files back.','Take a photo of the message with another phone.','From a different device, change your passwords, starting with your email and bank.','Report it to your local police and the Canadian Anti-Fraud Centre.','Get help from a computer repair shop or someone you trust. The device may need to be erased. Only then put your files back from a backup.'],[['Cyber Centre: recover from ransomware','https://www.cyber.gc.ca/en/guidance/ransomware-how-recover-and-get-back-track']]],
 control:['Someone is controlling my computer',['Hang up if you are on a call with them.','Disconnect it. Turn off Wi-Fi and unplug the network cable. If you can’t, turn the computer off.','If you opened your bank account, call your bank now. Use the number on the back of your card.','From a different device, change your passwords, starting with your email and bank.','Have the computer checked by a repair shop or someone you trust before you use it again.','Report it to the Canadian Anti-Fraud Centre.']],
 account:['My account was hacked',['Go to the real website or app yourself. Don’t use a link from a message.','Use “Forgot password” or the account recovery page.','Choose a new password you use nowhere else. Change it on other sites where you used the old one.','Turn on two-step login, and sign out all other devices.','Can’t get back in? Contact the company’s support through its official website.','Warn your contacts. The hacker may message them pretending to be you.'],[['Get Cyber Safe: recover a hacked account','https://www.getcybersafe.gc.ca/en/blogs/recovering-hacked-account']]],
 money:['I gave a scammer money or information',['Stop all contact with them. Don’t send more.','Call your bank now, using the number on the back of your card. If the scammer called your home phone, use a different phone. Ask if they can stop the payment.','If you shared your SIN or ID, call both Equifax and TransUnion and ask for a fraud alert. In Ontario and Quebec, you can also ask for a free credit freeze.','Change any password you shared.','Keep messages, receipts and phone numbers.','Report it to your local police and ask for a file number. Then report it to the Canadian Anti-Fraud Centre.','Watch for a second scam. Anyone who promises to get your money back for a fee is almost certainly a scammer, even if they say they are the police or the Anti-Fraud Centre.'],[['Anti-Fraud Centre: what victims should do','https://antifraudcentre-centreantifraude.ca/scams-fraudes/victim-victime-eng.htm']]],
 breach:['My information was in a data breach',['Check that the notice is real. Go to the company’s website yourself. Don’t use the link in the message.','Change your password there, and anywhere else you used it.','Turn on two-step login.','Check your bank and credit card statements for anything you don’t know.','If your SIN or ID was exposed, call both Equifax and TransUnion and ask for a fraud alert. In Ontario and Quebec, you can also ask for a free credit freeze.','Expect scam calls and emails that use your real details.']],
 photos:['Someone is threatening to share my private photos',['Stop replying. Don’t pay, and don’t send more photos. Giving in usually leads to more demands.','Take screenshots of the messages and of their profile, including the username. Then block them.','Don’t delete your own account. It may hold proof the police need.','Already paid? Cancel the payment if it has not been collected yet, and call your bank.','Tell someone you trust. You don’t have to handle this alone.','Under 18? NeedHelpNow.ca can help you get the photos taken down. You can report it to Cybertip.ca without giving your name.','18 or older? Report it to your local police, and to the app where it happened.','Ignore anyone who offers to remove the photos for a fee. That is often another scam.'],[['Under 18: get help from NeedHelpNow.ca','https://needhelpnow.ca/en/'],['Under 18: report to Cybertip.ca','https://www.cybertip.ca/en/report/']]],
 phone:['My phone was stolen or suddenly lost service',['Stolen? Lock it right away from another device, with Find My (Apple) or Find Hub (Google).','Lost service but still have the phone? Check if your phone company has an outage. If not, someone may have taken over your number.','From another phone, call your phone company. Ask them to block the phone or protect your number. For a stolen phone, they will need its IMEI number. Look on the box or the receipt.','Call your bank. Your login codes may be going to the thief.','From a different device, change your passwords, starting with your email and bank.','If it was stolen, report it to your local police. Don’t try to get it back yourself.','Once you are safe, use an app for login codes instead of text messages where you can.'],[['Get Cyber Safe: phones and tablets','https://www.getcybersafe.gc.ca/en/secure-your-devices/phones-and-tablets']]]},
 care:'This is not your fault. If you are in crisis or thinking about suicide, call or text 9-8-8. It is free, day or night.',kids:'Young people can also call Kids Help Phone at 1-800-668-6868, or text 686868.',
 report:['Report to the Anti-Fraud Centre','https://antifraudcentre-centreantifraude.ca/report-signalez-eng.htm'],tel:'By phone: 1-888-495-8501, Monday to Friday, 10 a.m. to 4:45 p.m. Eastern. Closed on holidays.',
 acts:[['Get ready before a disruption','Keep water, food, a flashlight, a charged battery pack, some cash and key phone numbers on paper.',['Government checklist','https://www.cyber.gc.ca/en/guidance/preparing-digital-disruption-itsap10009'],['Get Prepared','https://www.getprepared.gc.ca/']],['Hit by a scam or fraud','Stop replying, call your bank using the number on your card, then report it.',['Report to the Anti-Fraud Centre','https://antifraudcentre-centreantifraude.ca/report-signalez-eng.htm']],['Your organization was hacked','Contact your IT team, keep the evidence, and report it to the Cyber Centre and police.',['Report a cyber incident','https://www.cyber.gc.ca/en/incident-management']],['Protect yourself today','Turn on automatic updates and two-step login, and back up what you can’t lose.',['Get Cyber Safe','https://www.getcybersafe.gc.ca/en']],['Smell gas?','Leave right away. Call 911 or your gas company from outside.'],['Got a scam text?','Forward it to 7726 (SPAM), then delete it.']],
 expH:'Cyber Watch',expP:'Public signals of cyberattacks and new software flaws, in one place. Select anything to dig in.',cyL:'Cyber status: Canada',cyB:'Open Cyber Watch',
  cy:{bad:'Cyberattack reported',warn:'Recent cyberattacks reported',alert:'Serious cyber alert issued',off:'Unusual outages, cause unknown',ok:'No active cyberattack reported',unknown:'Cyber status not available'},
  cyP:{bad:'Reported in the last 48 hours. Check the source for details.',warn:'We see no report of a new attack in the last 48 hours. Latest reports:',alert:'The Canadian Centre for Cyber Security issued a serious alert in the last 7 days.',off:'Several key services stopped answering. That can be a fault, not an attack.',ok:'Based on public reports. Many attacks are never announced.',unknown:'We could not check the reports this time.'},
  sig:['attacks in the news, last 14 days','status pages naming an attack','serious federal alerts, last 7 days','key services down now','flaws newly exploited, last 7 days'],chart:'Activity, last 14 days',kd:{all:'Everything',attack:'Attacks reported',alert:'Official alerts',flaw:'Exploited flaws',ai:'AI companies',tools:'Feeds and tools'},one:['Attack reported','Exploited flaw','AI company notice','AI product flaw'],aiH:'Security notices from AI companies',aiFlaw:'A flaw is a weak spot, not proof of an attack. Open the page to see if you need to update.',aiDo:'The company published this itself. Read it to see if you need to do anything.',seek:'Search: product, company or CVE',count:n=>n+(n==1?' event':' events'),cccs:'Canadian Centre for Cyber Security',atkDo:'This is a news report. Check with the organization before you act.',flawDo:'Attackers are using this flaw. If you run this product, update it first.',major:'Serious alert.',majorDo:'Read it and share it with your IT person.',home:'For everyone.',homeDo:'If you use this product, install the latest update.',it:'For IT teams.',itDo:'If you run it, read the advisory and update. Home users likely have nothing to do.',copy:'Copy source',copied:'Copied',
 ransom:'Used in ransomware',feed:'Copy feed link',
 resP:'Add a feed to Teams, Slack or Outlook to get new items as they come.',res:[['Our feed (RSS)','feed-en.xml','Messages, alerts and incidents in one feed'],['Technology feed (RSS)','feed-tech.xml','Incidents at cloud and tech providers'],['National Cyber Threat Assessment 2027–2028','https://www.cyber.gc.ca/en/guidance/national-cyber-threat-assessment-2027-2028','Cyber Centre'],['Threat notification service','https://www.cyber.gc.ca/en/tools-services/national-cyber-threat-notification-system','Cyber Centre, for organizations'],['Baseline controls for small organizations','https://www.cyber.gc.ca/en/guidance/baseline-cyber-security-controls-small-and-medium-organizations','Cyber Centre'],['Cyber Centre tools and services','https://www.cyber.gc.ca/en/tools-services','Includes Assemblyline malware analysis'],['National Vulnerability Database','https://nvd.nist.gov/','NIST'],['Exploit prediction scores (EPSS)','https://www.first.org/epss/','FIRST'],['ATT&CK','https://attack.mitre.org/','MITRE attacker techniques']],
 priv:'Privacy: we count visits with Cloudflare Web Analytics, without cookies. We never see who you are.',foot:'Independent project, not connected to any government or company shown. “Up” means a company reports no serious problem or its website answers. Checks are automatic and can be wrong or late, so confirm on the official page. In an emergency, call 911. Headlines: Global News. Quebec outages: Hydro-Québec (CC BY-NC 4.0). Internet networks: IODA, Georgia Tech. Map: Natural Earth.'},
fr:{name:'Sentinelle boréale',title:'Sentinelle boréale | En panne? État des services au Canada',by:'Conçu par ',contactH:'Travaillez avec nous',contactP:'Collaboration, commandite, médias ou erreur à signaler. Le formulaire est hébergé par Google.',contactB:'Ouvrir le formulaire',tag:'Veille indépendante des services essentiels du Canada',other:'English',
 
 good:'Aucune panne majeure trouvée',things:n=>n>1?n+' choses à savoir maintenant':'1 chose à savoir maintenant',unsure:'Nous n’avons pas pu tout vérifier',
 stale:'Nous avons du mal à actualiser la page. Nous y travaillons, et la page continue d’essayer. Les anciens résultats sont masqués : consultez les pages officielles pour l’instant.',late:'Nous avons du mal à actualiser la page. Nous y travaillons, et la page continue d’essayer. Les résultats affichés peuvent être périmés.',partial:'Certaines vérifications ont échoué. Nous les reprendrons à la prochaine mise à jour.',fail:'Impossible de charger l’état. Réessayez plus tard.',ago:n=>n<1?'Actualisé à l’instant':'Actualisé il y a '+(n<60?n+' min':Math.floor(n/60)+' h '+n%60+' min'),next:x=>'Prochaine mise à jour dans environ '+x,due:'Mise à jour imminente',trouble:'Mise à jour retardée',
 k:['services en marche','clients sans électricité (C.-B., Ontario, Québec, Nouvelle-Écosse)','messages fédéraux sur la cybersécurité, 45 derniers jours','incidents signalés, 14 derniers jours'],
 nav:[['act','Obtenir de l’aide'],['board','Tableau d’état'],['exp','Cyberveille'],['m','Carte'],['gov','Messages du gouvernement'],['inc','Incidents'],['learn','Apprendre'],['contact','Contact']],
 boardH:'Tableau d’état',boardP:'Chaque voyant est un service. Ouvrez un groupe ou cherchez un nom.',netH:'Internet au Canada',netUp:n=>'Les '+n+' grands fournisseurs sont en marche.',netP:'Montre les grandes pannes d’Internet. Le service cellulaire et les problèmes locaux peuvent ne pas y figurer.',net:{up:'Son réseau Internet fonctionne normalement.',problem:'Une partie de son réseau Internet ne répond pas. Des clients peuvent être hors ligne.',down:'Une grande partie de son réseau Internet ne répond pas.',unknown:'Nous n’avons pas pu vérifier son réseau Internet cette fois-ci.'},netLead:{problem:'une partie de son réseau Internet est en panne',down:'grande panne d’Internet'},find:'Chercher : banque, ville, appli…',where:'Siège',loc:{'':'Partout',CA:'Canada',US:'États-Unis',X:'Autre'},from:{CA:'Canada',US:'États-Unis',AU:'Australie'},
 g:{cloud:'Infonuagique',work:'Outils de travail et IA',canada:'Techno canadienne',finance:'Banques et paiements',ict:'Téléphone et Internet',energy:'Énergie',government:'Gouvernement',transport:'Voyage et livraison',food:'Alimentation',health:'Santé',safety:'Sécurité publique',city:'Électricité, gaz, eau en ville'},
 s:{up:'En marche',problem:'Problème',down:'En panne',unknown:'Non vérifié'},upOf:(a,b)=>a+' sur '+b+' en marche',attn:'À surveiller',calm:'Rien n’est en panne en ce moment.',none:'Aucun service trouvé.',minor:'problème mineur',close:'Fermer',official:'Ouvrir la page officielle',dc:'Centres de données au Canada : ',reported:'Signalé par l’entreprise :',noRep:'L’entreprise ne signale aucun problème.',site:'Son site Web répond.',siteDown:'Son site Web ne répond plus à nos vérifications.',siteUnk:'Nous n’avons pas pu le joindre à la dernière vérification. Cela ne veut pas dire qu’il est en panne.',fixed:n=>n+(n>1?' problèmes réglés':' problème réglé')+' dans les 7 derniers jours',
 more:'Voir plus',less:'Voir moins',mapH:'Électricité, gaz et eau par ville',mapP:'Choisissez une province, puis une ville.',allCan:'Tout le Canada',key:['Normal','À surveiller','Problème majeur','Non vérifié'],power:'Électricité',gas:'Gaz naturel',water:'Eau',noGas:'Aucun distributeur de gaz répertorié',allP:'Le Canada en bref',pickP:'Choisissez un endroit sur la carte ou dans la liste.',
 out:n=>n+' clients sans électricité',only:' (Hydro One seulement)',zoom:'Agrandir le sud',zoomOut:'Toute la province',noCount:'Aucun décompte en direct ici.',outMap:'Carte des pannes',advis:'Avis officiels sur l’eau',askW:'Pour les avis d’ébullition, consultez votre ville.',inNews:'Dans les nouvelles',fn:'Avis dans les Premières Nations',
 govH:'Messages du gouvernement',govP:'Toutes les annonces fédérales récentes que nous trouvons sur la cybersécurité, tous ministères confondus, et les conseils du Centre pour la cybersécurité.',pin:'À lire d’abord',
 emH:'Alertes d’urgence au public',emNone:'✓ Aucune alerte active trouvée (hors météo).',emP:'Selon En Alerte, le système qui envoie les alertes aux téléphones, à la télé et à la radio. Les alertes météo sont exclues.',until:'Secteur : ',
 incH:'Incidents signalés',incP:'Manchettes sur les piratages et les pannes touchant des services essentiels, choisies automatiquement (en anglais). Une manchette n’est pas une confirmation.',noInc:'Rien de récent.',cant:'Impossible de charger cette source.',kinds:{cyber:'Cyber',power:'Électricité',gas:'Gaz',water:'Eau',telecom:'Télécom'},
 actH:'Quoi faire',helpH:'Besoin d’aide maintenant?',helpP:'Choisissez ce qui se passe. Si quelqu’un est en danger, appelez le 911.',print:'Imprimer ces étapes',learnH:'Apprenez à vous protéger en ligne',learnP:'Repérez les fraudes, protégez vos renseignements et utilisez l’IA de façon sûre. Cinq leçons d’une minute.',learnB:'Commencer',
 help:{locked:['Mes fichiers sont verrouillés et on exige de l’argent',['Déconnectez l’appareil. Coupez le Wi-Fi et débranchez le câble réseau. Si c’est impossible, éteignez-le. Cessez de l’utiliser.','Ne vous pressez pas de payer. Payer ne garantit pas de récupérer vos fichiers.','Prenez le message en photo avec un autre téléphone.','Sur un autre appareil, changez vos mots de passe, en commençant par votre courriel et votre banque.','Signalez-le à votre police locale et au Centre antifraude du Canada.','Demandez l’aide d’un atelier de réparation ou d’une personne de confiance. Il faudra peut-être effacer l’appareil. Remettez ensuite vos fichiers à partir d’une sauvegarde.'],[['Centre pour la cybersécurité : se remettre d’un rançongiciel','https://www.cyber.gc.ca/fr/orientation/rancongiciel-comment-vous-en-remettre']]],
 control:['Quelqu’un contrôle mon ordinateur',['Raccrochez si vous êtes au téléphone avec cette personne.','Déconnectez l’ordinateur. Coupez le Wi-Fi et débranchez le câble réseau. Si c’est impossible, éteignez-le.','Si vous avez ouvert votre compte bancaire, appelez votre banque maintenant, au numéro au dos de votre carte.','Sur un autre appareil, changez vos mots de passe, en commençant par votre courriel et votre banque.','Faites vérifier l’ordinateur par un atelier de réparation ou une personne de confiance avant de le réutiliser.','Signalez-le au Centre antifraude du Canada.']],
 account:['Mon compte a été piraté',['Allez vous-même sur le vrai site ou la vraie appli. N’utilisez pas un lien reçu dans un message.','Utilisez « Mot de passe oublié » ou la page de récupération du compte.','Choisissez un nouveau mot de passe que vous n’utilisez nulle part ailleurs. Changez-le aussi sur les sites où vous utilisiez l’ancien.','Activez la connexion en deux étapes et déconnectez tous les autres appareils.','Toujours bloqué? Contactez le soutien de l’entreprise par son site officiel.','Avertissez vos contacts. Le pirate pourrait leur écrire en se faisant passer pour vous.'],[['Pensez cybersécurité : récupérer un compte piraté','https://www.pensezcybersecurite.gc.ca/fr/blogues/recuperer-un-compte-pirate']]],
 money:['J’ai donné de l’argent ou des renseignements à un fraudeur',['Cessez tout contact. N’envoyez rien de plus.','Appelez votre banque maintenant, au numéro au dos de votre carte. Si le fraudeur a appelé sur votre ligne fixe, utilisez un autre téléphone. Demandez si elle peut arrêter le paiement.','Si vous avez donné votre NAS ou une pièce d’identité, appelez Equifax et TransUnion et demandez une alerte à la fraude. En Ontario et au Québec, vous pouvez aussi demander un gel de crédit gratuit.','Changez tout mot de passe que vous avez donné.','Conservez les messages, les reçus et les numéros de téléphone.','Signalez-le à votre police locale et demandez un numéro de dossier. Signalez-le ensuite au Centre antifraude du Canada.','Méfiez-vous d’une deuxième fraude. Quiconque promet de récupérer votre argent contre des frais est presque certainement un fraudeur, même s’il dit être de la police ou du Centre antifraude.'],[['Centre antifraude : quoi faire si vous êtes victime','https://antifraudcentre-centreantifraude.ca/scams-fraudes/victim-victime-fra.htm']]],
 breach:['Mes renseignements ont fait l’objet d’une fuite',['Vérifiez que l’avis est vrai. Allez vous-même sur le site de l’entreprise. N’utilisez pas le lien du message.','Changez votre mot de passe à cet endroit et partout où vous l’utilisiez.','Activez la connexion en deux étapes.','Vérifiez vos relevés bancaires et de carte de crédit.','Si votre NAS ou une pièce d’identité a été exposé, appelez Equifax et TransUnion et demandez une alerte à la fraude. En Ontario et au Québec, vous pouvez aussi demander un gel de crédit gratuit.','Attendez-vous à des appels et courriels frauduleux qui utilisent vos vrais renseignements.']],
 photos:['On menace de diffuser mes photos intimes',['Cessez de répondre. Ne payez pas et n’envoyez pas d’autres photos. Céder entraîne généralement d’autres demandes.','Faites des captures d’écran des messages et du profil de la personne, y compris son nom d’utilisateur. Bloquez-la ensuite.','Ne supprimez pas votre propre compte. Il peut contenir des preuves utiles à la police.','Vous avez déjà payé? Annulez le paiement s’il n’a pas encore été encaissé et appelez votre banque.','Parlez-en à une personne de confiance. Vous n’avez pas à vivre cela seul.','Moins de 18 ans? AidezMoiSVP.ca peut vous aider à faire retirer les photos. Vous pouvez faire un signalement à Cyberaide.ca sans donner votre nom.','18 ans ou plus? Signalez-le à votre police locale et à l’appli où cela s’est passé.','Ignorez quiconque offre de retirer les photos contre des frais. C’est souvent une autre fraude.'],[['Moins de 18 ans : obtenir l’aide d’AidezMoiSVP.ca','https://needhelpnow.ca/fr/'],['Moins de 18 ans : la sextorsion, sur Cyberaide.ca','https://www.cyberaide.ca/fr/dangers-internet/sextorsion/']]],
 phone:['Mon téléphone a été volé ou n’a soudainement plus de service',['Volé? Verrouillez-le tout de suite à partir d’un autre appareil, avec Localiser (Apple) ou Localisateur (Google).','Plus de service, mais vous avez encore le téléphone? Vérifiez si votre fournisseur a une panne. Sinon, quelqu’un a peut-être pris le contrôle de votre numéro.','D’un autre téléphone, appelez votre fournisseur. Demandez-lui de bloquer l’appareil ou de protéger votre numéro. Pour un téléphone volé, il aura besoin du numéro IMEI. Regardez sur la boîte ou le reçu.','Appelez votre banque. Vos codes de connexion sont peut-être envoyés au voleur.','Sur un autre appareil, changez vos mots de passe, en commençant par votre courriel et votre banque.','En cas de vol, signalez-le à votre police locale. N’essayez pas de le récupérer vous-même.','Une fois en sécurité, utilisez si possible une appli plutôt que les textos pour vos codes de connexion.'],[['Pensez cybersécurité : téléphones et tablettes','https://www.pensezcybersecurite.gc.ca/fr/securisez-vos-appareils/telephones-et-tablettes']]]},
 care:'Ce n’est pas votre faute. Si vous êtes en crise ou pensez au suicide, appelez ou textez le 9-8-8. C’est gratuit, jour et nuit.',kids:'Les jeunes peuvent aussi appeler Jeunesse, J’écoute au 1-800-668-6868, ou texter au 686868.',
 report:['Signaler au Centre antifraude','https://antifraudcentre-centreantifraude.ca/report-signalez-fra.htm'],tel:'Par téléphone : 1-888-495-8501, du lundi au vendredi, de 10 h à 16 h 45, heure de l’Est. Fermé les jours fériés.',
 acts:[['Se préparer à une perturbation','Gardez de l’eau, de la nourriture, une lampe de poche, une batterie chargée, un peu d’argent comptant et vos numéros importants sur papier.',['Liste du gouvernement','https://www.cyber.gc.ca/fr/orientation/preparation-perturbation-numerique-itsap10009'],['Préparez-vous','https://www.preparez-vous.gc.ca/']],['Victime d’une fraude','Cessez de répondre, appelez votre banque au numéro figurant sur votre carte, puis signalez la fraude.',['Signaler au Centre antifraude','https://antifraudcentre-centreantifraude.ca/report-signalez-fra.htm']],['Votre organisation a été piratée','Avisez votre équipe TI, conservez les preuves, puis signalez l’incident au Centre pour la cybersécurité et à la police.',['Signaler un incident (en anglais)','https://www.cyber.gc.ca/en/incident-management']],['Vous protéger dès aujourd’hui','Activez les mises à jour automatiques et la connexion en deux étapes, et sauvegardez l’essentiel.',['Pensez cybersécurité','https://www.pensezcybersecurite.gc.ca/fr']],['Odeur de gaz?','Sortez immédiatement. Appelez le 911 ou votre distributeur de l’extérieur.'],['Texto frauduleux?','Transférez-le au 7726, puis supprimez-le.']],
 expH:'Cyberveille',expP:'Les signaux publics de cyberattaques et les nouvelles failles, au même endroit. Choisissez un élément pour en savoir plus.',cyL:'État cyber : Canada',cyB:'Ouvrir la Cyberveille',
  cy:{bad:'Cyberattaque signalée',warn:'Cyberattaques signalées récemment',alert:'Alerte cyber grave émise',off:'Pannes inhabituelles, cause inconnue',ok:'Aucune cyberattaque active signalée',unknown:'État cyber non disponible'},
  cyP:{bad:'Signalée dans les 48 dernières heures. Consultez la source pour les détails.',warn:'Aucune nouvelle attaque signalée dans les 48 dernières heures. Derniers signalements (en anglais) :',alert:'Le Centre canadien pour la cybersécurité a émis une alerte grave dans les 7 derniers jours.',off:'Plusieurs services clés ne répondent plus. Il peut s’agir d’une panne, et non d’une attaque.',ok:'Selon les signalements publics. Beaucoup d’attaques ne sont jamais annoncées.',unknown:'Nous n’avons pas pu vérifier les signalements cette fois-ci.'},
  sig:['attaques dans les nouvelles, 14 derniers jours','pages d’état mentionnant une attaque','alertes fédérales graves, 7 derniers jours','services clés en panne','failles nouvellement exploitées, 7 derniers jours'],chart:'Activité, 14 derniers jours',kd:{all:'Tout',attack:'Attaques signalées',alert:'Alertes officielles',flaw:'Failles exploitées',ai:'Sociétés d’IA',tools:'Fils et outils'},one:['Attaque signalée','Faille exploitée','Avis d’une société d’IA','Faille d’un produit d’IA'],aiH:'Avis de sécurité des sociétés d’IA (en anglais)',aiFlaw:'Une faille est un point faible, pas la preuve d’une attaque. Ouvrez la page pour savoir si vous devez faire une mise à jour.',aiDo:'La société a publié cet avis elle-même, en anglais. Lisez-le pour savoir si vous devez agir.',seek:'Chercher : produit, entreprise ou CVE',count:n=>n+(n>1?' événements':' événement'),cccs:'Centre canadien pour la cybersécurité',atkDo:'Il s’agit d’une nouvelle publiée par un média. Vérifiez auprès de l’organisation avant d’agir.',flawDo:'Des pirates utilisent cette faille. Si vous utilisez ce produit, mettez-le à jour en premier.',major:'Alerte grave.',majorDo:'Lisez-la et transmettez-la à votre équipe TI.',home:'Pour tout le monde.',homeDo:'Si vous utilisez ce produit, installez la dernière mise à jour.',it:'Pour les équipes TI.',itDo:'Si vous l’utilisez, lisez l’avis et faites la mise à jour. À la maison, il n’y a probablement rien à faire.',copy:'Copier la source',copied:'Copié',
 ransom:'Utilisée par des rançongiciels',feed:'Copier le lien du fil',
 resP:'Ajoutez un fil à Teams, Slack ou Outlook pour recevoir les nouveautés.',res:[['Notre fil (RSS)','feed-fr.xml','Messages, alertes et incidents réunis'],['Fil technologique (RSS)','feed-tech.xml','Incidents des fournisseurs technologiques, en anglais'],['Évaluation des cybermenaces nationales 2027-2028 (en anglais)','https://www.cyber.gc.ca/en/guidance/national-cyber-threat-assessment-2027-2028','Centre pour la cybersécurité'],['Outils et services','https://www.cyber.gc.ca/fr/outils-services','Centre pour la cybersécurité'],['Orientation','https://www.cyber.gc.ca/fr/orientation','Centre pour la cybersécurité'],['National Vulnerability Database','https://nvd.nist.gov/','NIST (en anglais)'],['EPSS','https://www.first.org/epss/','Probabilité d’exploitation, FIRST (en anglais)'],['ATT&CK','https://attack.mitre.org/','Techniques d’attaque, MITRE (en anglais)']],
 priv:'Confidentialité : nous comptons les visites avec Cloudflare Web Analytics, sans témoins (cookies). Nous ne voyons jamais qui vous êtes.',foot:'Projet indépendant, sans lien avec les gouvernements ou entreprises affichés. « En marche » : l’entreprise ne signale aucun problème grave ou son site répond. Les vérifications sont automatiques et peuvent être erronées ou tardives : confirmez sur la page officielle. En cas d’urgence, appelez le 911. Manchettes : Global News. Pannes au Québec : Hydro-Québec (CC BY-NC 4.0). Réseaux Internet : IODA, Georgia Tech. Carte : Natural Earth.'}};
const PV={BC:['British Columbia','Colombie-Britannique'],AB:['Alberta','Alberta'],SK:['Saskatchewan','Saskatchewan'],MB:['Manitoba','Manitoba'],ON:['Ontario','Ontario'],QC:['Quebec','Québec'],NB:['New Brunswick','Nouveau-Brunswick'],NS:['Nova Scotia','Nouvelle-Écosse'],PE:['Prince Edward Island','Île-du-Prince-Édouard'],NL:['Newfoundland and Labrador','Terre-Neuve-et-Labrador'],YT:['Yukon','Yukon'],NT:['Northwest Territories','Territoires du Nord-Ouest'],NU:['Nunavut','Nunavut']};
const MAJOR={BC:10000,ON:10000,QC:10000,NS:5000},OUT={BC:'https://www.bchydro.com/outages',AB:'https://www.alberta.ca/power-outages',SK:'https://www.saskpower.com/outages',MB:'https://www.hydro.mb.ca/outages/outage-map/',ON:'https://stormcentre.hydroone.com/',QC:'https://pannes.hydroquebec.com/',NB:'https://www.nbpower.com/en/outages',NS:'https://outagemap.nspower.ca/',PE:'https://www.maritimeelectric.com/outages/outage-map/outage-map/',NL:'https://newfoundlandpower.com/Outages/Outage-Map'};
const WATER={MB:'https://www.gov.mb.ca/water/drinking-water/advisory/map.html',NS:'https://novascotia.ca/nse/water/boiladvisory.asp',NL:'https://www.gov.nl.ca/ecc/waterres/drinkingwater/advisories/',NT:'https://www.hss.gov.nt.ca/en/services/boil-water-advisories'},FN='https://www.sac-isc.gc.ca/eng/1562856509704/1562856530304';
// Crowded areas that get their own closer view.
const SOUTH={BC:['Vancouver','Surrey','Victoria','Nanaimo','Kelowna','Kamloops'],ON:['Windsor','London','Kitchener','Guelph','Hamilton','Brampton','Mississauga','Toronto','Oshawa','Barrie'],QC:['Montréal','Montreal','Laval','Longueuil','Trois-Rivières','Sherbrooke','Québec','Quebec City','Gatineau']};
// This page's own version. When a newer one is published, open pages reload themselves once.
const MINE=document.querySelector('script[src]').src.split('v=')[1];
function newer(){if(!data?.page||data.page==MINE)return false;try{if(sessionStorage.tried==data.page)return false;sessionStorage.tried=data.page}catch{return false}location.reload();return true}
const FORM='https://docs.google.com/forms/d/e/1FAIpQLScR7XdZUZweibk-w3olXiP2WA_5kcNk81nSxbRhU1He8rFp9A/viewform';
const $=id=>document.getElementById(id);
// All feed text goes in through textContent, never as HTML.
const el=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...k);return e};
// Links may only go to secure pages or to this site.
const link=(t,u)=>{const a=el('a','',t);if(/^(https:\/\/|#|feed-[a-z]+\.xml$|learn\.html(\?lang=fr)?$)/.test(u))a.href=u;a.rel='noopener noreferrer';return a};
const btn=(c,f,...k)=>{const b=el('button',c,...k);b.type='button';b.onclick=f;return b};
const svg=(t,a,...k)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',t);for(const n in a)e.setAttribute(n,a[n]);e.append(...k);return e};
let store={};try{store=localStorage;store.getItem('x')}catch{store={}}
// A shared ?lang=fr link opens in French.
const asked=new URLSearchParams(location.search).get('lang');
let lang=['en','fr'].includes(asked)?asked:['en','fr'].includes(store.lang)?store.lang:navigator.language?.startsWith('fr')?'fr':'en',data=null,geo=null,failed=false,south=false,prov=Object.hasOwn(PV,store.prov||'')?store.prov:'',open='',from='',query='',full={};
const F=()=>lang=='fr'?1:0,pn=k=>PV[k][F()],loc=()=>lang+'-CA',num=n=>n.toLocaleString(loc()),day=d=>new Date(d.length==10?d+'T12:00':d).toLocaleDateString(loc(),{dateStyle:'medium'});
// Some Canadian companies write "English // Français" in one title.
const own=x=>x.split(' // ')[F()]||x;
const stale=()=>Date.now()-new Date(data.updated)>3*36e5,since=(d,h)=>Date.now()-new Date(d)<h*36e5;
const sv=i=>data.services[i],st=i=>stale()?'unknown':sv(i).state,nm=i=>{const g=/^g([A-Z]{2})$/.exec(i);return g&&lang=='fr'?'Gouvernement – '+pn(g[1]):sv(i).name};
const pw=k=>stale()?null:data.power[k],news=k=>(data.incidents||[]).filter(i=>i.where?.includes(k)&&since(i.date,i.kind=='cyber'?336:24));
const ids=k=>[...new Set(data.cities.filter(c=>c.prov==k).flatMap(c=>[...c.power,...c.gas,...c.water]))];
const level=k=>{const s=ids(k).map(st);return pw(k)>=MAJOR[k]?'bad':s.includes('down')||news(k).length?'warn':s.filter(x=>x=='unknown').length>s.length/2?'unknown':'ok'};
const flat=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const RANK=['down','problem','unknown','up'],byRank=(a,b)=>RANK.indexOf(st(a))-RANK.indexOf(st(b))||nm(a).localeCompare(nm(b),lang);
const light=s=>{const e=el('i','l '+s);e.setAttribute('aria-hidden','true');return e},badge=s=>el('span','b '+s,T[lang].s[s]);

// ---- Status board: twelve groups of lights, a search box and a location filter.
function detail(i){
 const t=T[lang],x=sv(i),s=st(i),n=stale()?[]:x.notes||[],d=$('detail');
 const where=data.cities.filter(c=>[...c.power,...c.gas,...c.water].includes(i)).map(c=>c[lang]);
 const say=x.notes&&s!='unknown'?n.length?[el('p','',t.reported),el('ul','',...n.map(v=>el('li','',own(v))))]:[el('p','',t.noRep)]:[...(x.net?[el('p','',t.net[stale()?'unknown':x.net])]:[]),el('p','',(w=>w=='up'?t.site:w=='down'?t.siteDown:t.siteUnk)(stale()?'unknown':x.web||s))];
 d.replaceChildren(el('div','dh',el('h3','',nm(i)),badge(s)),el('p','',t.where+(F()?' : ':': ')+t.from[x.from]),...(x.dc?[el('p','',t.dc+x.dc)]:[]),...(where.length?[el('p','',where.join(', '))]:[]),...say,...(x.fixed&&!stale()?[el('p','',t.fixed(x.fixed))]:[]),
  el('div','df',link(t.official,x.url),btn('',()=>d.close(),t.close)));
 d.setAttribute('aria-label',nm(i));d.showModal();
}
const tile=i=>{const t=T[lang],x=sv(i),s=st(i);return btn('tile '+s,()=>detail(i),el('span','n',nm(i)),el('span','w',t.from[x.from]+(s=='up'&&x.notes?.length?' · '+t.minor:'')),badge(s))};
const cols=()=>innerWidth>1000?4:innerWidth>640?3:2;
// The internet strip reads each provider's network, not just its website.
function drawNet(){
 const t=T[lang],l=Object.keys(data.services).filter(i=>sv(i).net),net=i=>stale()?'unknown':sv(i).net;
 $('net').hidden=!l.length;if(!l.length)return;
 $('net').replaceChildren(el('div','nh',el('h3','',t.netH),...(l.every(i=>net(i)=='up')?[el('span','calm',t.netUp(l.length))]:[])),el('div','np',...l.sort((a,b)=>RANK.indexOf(net(a))-RANK.indexOf(net(b))).map(i=>btn('nb '+net(i),()=>detail(i),light(net(i)),el('strong','',nm(i)),el('span','',t.s[net(i)])))),el('p','sub',t.netP));
}
function drawBoard(){
 const t=T[lang],all=Object.keys(data.services).filter(i=>!from||(from=='X'?!['CA','US'].includes(sv(i).from):sv(i).from==from)),q=flat(query.trim());
 $('where').replaceChildren(...Object.entries(t.loc).map(([k,v])=>{const b=btn('',()=>{from=k;drawBoard();$('where').querySelector('[aria-pressed=true]').focus()},v);b.setAttribute('aria-pressed',from==k);return b}));
 const box=$('groups');
 // While someone searches, results sit right under the search box.
 $('net').hidden=!!q||!$('net').childElementCount;
 if(q){
  const near=i=>data.cities.filter(c=>[...c.power,...c.gas,...c.water].includes(i)).map(c=>c.en+' '+c.fr).join(' ');
  const r=all.filter(i=>flat(nm(i)+' '+t.g[sv(i).group]+' '+near(i)).includes(q)).sort(byRank);
  box.className='tiles';box.replaceChildren(...r.map(tile));$('found').textContent=r.length?'':t.none;$('attn').hidden=true;return}
 $('found').textContent='';box.className='groups';
 const bad=all.filter(i=>['down','problem'].includes(st(i))).sort(byRank);
 $('attn').hidden=false;$('attn').replaceChildren(...(bad.length?[el('h3','',t.attn),el('div','tiles',...bad.map(tile))]:[el('p','calm',stale()?t.s.unknown:t.calm)]));
 const gs=Object.keys(t.g).map(g=>[g,all.filter(i=>sv(i).group==g).sort(byRank)]).filter(([,l])=>l.length),kids=gs.map(([g,l])=>{
  const b=btn('group'+(g==open?' on':''),()=>{open=open==g?'':g;drawBoard();const e=$('groups').querySelector('[data-g="'+g+'"]');e.focus();e.scrollIntoView({block:'nearest'})},el('span','gn',t.g[g]),el('span','gc',t.upOf(l.filter(i=>st(i)=='up').length,l.length)),el('span','ls',...l.map(i=>light(st(i)))));
  b.dataset.g=g;b.setAttribute('aria-expanded',g==open);return b});
 // The open group unfolds right under the row that was clicked.
 const at=gs.findIndex(([g])=>g==open);
 if(at>=0)kids.splice(Math.min(kids.length,(Math.floor(at/cols())+1)*cols()),0,el('div','tiles in',...(open=='work'&&data.ai?.some(a=>!a.flaw)?[el('div','ain',el('h3','',t.aiH),...data.ai.filter(a=>!a.flaw).slice(0,3).map(a=>el('p','',link(a.by+(F()?' : ':': ')+a.title,a.link),' '+day(a.date))))]:[]),...gs[at][1].map(tile)));
 box.replaceChildren(...kids);
}

// ---- Map
function pick(k){prov=k;south=false;store.prov=k;drawMap()}
function drawMap(){
 const t=T[lang],o=(v,x)=>{const e=el('option','',x);e.value=v;return e};
 $('prov').replaceChildren(o('',t.allP),...Object.keys(PV).map(k=>o(k,pn(k))));$('prov').value=prov;$('prov').setAttribute('aria-label',t.pickP);
 $('key').replaceChildren(...['#2b5475','#8f6410','#b3352b','#536074'].map((c,i)=>{const b=el('i');b.style.background=c;return el('span','',b,t.key[i])}));
 if(geo){
  let [x,y,w,h]=[0,0,geo.w,geo.h];
  if(prov){let b=geo.provinces[prov].box;if(south){const c=data.cities.flatMap((c,i)=>c.prov==prov&&SOUTH[prov].includes(c.en)?[geo.cities[i]]:[]),X=c.map(p=>p[0]),Y=c.map(p=>p[1]);b=[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]}const p=Math.max(b[2]-b[0],b[3]-b[1])*.12+6;w=b[2]-b[0]+2*p;h=b[3]-b[1]+2*p;x=b[0]-p;y=b[1]-p;const r=geo.w/geo.h;if(w/h<r){x-=(h*r-w)/2;w=h*r}else{y-=(w/r-h)/2;h=w/r}}
  const W=$('map').clientWidth||700,placed=[],u=w/W,s=svg('svg',{viewBox:[x,y,w,h].join(' '),role:'group','aria-label':t.mapH});
  const order=Object.keys(PV).sort((a,b)=>(a==prov)-(b==prov));
  for(const k of order){const lv=level(k),i=['ok','warn','bad','unknown'].indexOf(lv),p=svg('path',{d:geo.provinces[k].d,class:lv+(k==prov?' on':''),tabindex:0,role:'button','aria-label':pn(k)+'. '+t.key[i]},svg('title',{},pn(k)+' · '+t.key[i]));p.onclick=()=>pick(k);p.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();pick(k)}};s.append(p)}
  const txt=(x,y,z,v)=>svg('text',{x,y,'font-size':z*u,'stroke-width':z*u/5},v);
  if(!prov)for(const k in PV){let [cx,cy]=geo.provinces[k].c;if(k=='PE'){cy-=16;cx+=10}if(k=='NS'){cx+=26;cy+=22}if(k=='NB')cx-=6;const lv=level(k);s.append(txt(cx,cy,Math.max(11,Math.min(18,W/40)),(lv=='bad'?'! ':'')+k))}
  // City names are placed where they fit. A name with no room is left out; its dot still works.
  const hits=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1],dots=[],names=[];
  data.cities.forEach((c,i)=>{if(!prov||c.prov==prov){const [cx,cy]=geo.cities[i];placed.push([cx-6*u,cy-6*u,cx+6*u,cy+6*u])}});
  data.cities.forEach((c,i)=>{if(prov&&c.prov!=prov)return;const [cx,cy]=geo.cities[i],q=[...c.power,...c.gas,...c.water].map(st),v=q.includes('down')?'bad':q.every(z=>z=='unknown')?'unknown':'ok';
   const dot=svg('circle',{cx,cy,r:(prov?5.5:W<500?2.2:3.5)*u,'stroke-width':1.2*u,class:v+(prov?' go':'')},svg('title',{},c[lang]));dot.onclick=()=>{const e=$('panel').querySelector('[data-c="'+i+'"]');$('panel').querySelectorAll('details').forEach(x=>x.open=x==e);e.scrollIntoView({block:'nearest'})};dots.push(dot);
   if(!prov)return;const label=(v=='bad'?'! ':'')+c[lang],L=label.length*8.2;
   for(const [dx,dy,an] of [[0,-11,'middle'],[10,5,'start'],[-10,5,'end'],[0,22,'middle'],[9,-8,'start'],[-9,-8,'end'],[9,17,'start'],[-9,17,'end']]){const X=cx+dx*u,Y=cy+dy*u,l=X-(an=='middle'?L/2:an=='end'?L:0)*u,b=[l,Y-12*u,l+L*u,Y+3*u];
    if(b[0]<x||b[2]>x+w||placed.some(p=>hits(p,b)))continue;placed.push(b);const n=txt(X,Y,15,label);n.style.textAnchor=an;names.push(n);break}});
  s.append(...names,...dots);
  $('map').replaceChildren(s)}
 $('south').hidden=!SOUTH[prov];$('south').textContent=south?t.zoomOut:t.zoom;
 const box=[];
 if(!prov){box.push(el('h3','',t.allP),el('p','',t.pickP));
  for(const k in PV){const lv=level(k),n=pw(k),b=link(pn(k),'#m');b.onclick=e=>{e.preventDefault();pick(k)};
   box.push(el('div','row',b,el('span','s '+lv,t.key[['ok','warn','bad','unknown'].indexOf(lv)]),...(n!=null?[el('small','',t.out(num(n)))]:[])))}
 }else{const n=pw(prov);box.push(el('h3','',pn(prov)),el('p','',n!=null?t.out(num(n))+(prov=='ON'?t.only:'')+'. ':t.noCount+' ',...(OUT[prov]?[link(t.outMap,OUT[prov])]:[])),
   el('p','',...(WATER[prov]?[link(t.advis,WATER[prov])]:[t.askW]),' · ',link(t.fn,FN)));
  const ns=news(prov);if(ns.length)box.push(el('div','city',el('h4','',t.inNews),...ns.map(i=>el('p','',link(i.title,i.link),' '+i.by+', '+day(i.date)))));
  for(const [c,i] of data.cities.map((c,i)=>[c,i]).filter(([c])=>c.prov==prov).sort((a,b)=>a[0][lang].localeCompare(b[0][lang],lang))){const g=['power','gas','water'].map(k=>[k,c[k]]),d=el('details','',el('summary','',el('span','',c[lang]),el('span','ls',...g.flatMap(([,l])=>l.map(i=>light(st(i)))))),el('div','rows',...g.map(([k,l])=>el('div','',el('span','dt',t[k]),...(l.length?l.map(i=>btn('mini',()=>detail(i),nm(i),badge(st(i)))):[el('span','dt',t.noGas)])))));d.dataset.c=i;box.push(d)}}
 $('panel').replaceChildren(...box);$('panel').scrollTop=0;
}

// ---- Cyber Watch. Nobody can see every attack, so this only reads public signals:
// news of attacks, status pages that name one, serious federal alerts, and key services going down.
const NAMED=/\b(ddos|denial.of.service|cyber.?attacks?|cyber.?security incident|ransomware|unauthori[sz]ed access)\b/i;
// Headlines about the aftermath of an older attack do not mean a new one.
const AFTER=/\b(contacted|settle\w*|arrest\w*|charged|sentenced|recover\w*|review|weeks after|months after|years? after|notif\w*|investigat\w*|made contact)\b/i;
function cyber(){
 const I=Object.keys(data.services),old=stale(),nw=(data.incidents||[]).filter(i=>i.kind=='cyber'),hot=nw.filter(i=>since(i.date,48)&&!AFTER.test(i.title));
 const named=old?[]:I.filter(i=>(sv(i).notes||[]).some(n=>NAMED.test(n))),al=(data.alerts[lang]||[]).filter(a=>a.major&&since(a.date,168)),off=old?[]:I.filter(i=>['government','finance','ict','energy'].includes(sv(i).group)&&st(i)=='down');
 const why=hot.length||named.length?'bad':nw.length?'warn':al.length?'alert':off.length>2?'off':data.incidents?'ok':'unknown';
 const show=[...named.map(i=>[nm(i)+': '+own(sv(i).notes.find(n=>NAMED.test(n))),sv(i).url]),...(hot.length?hot:nw).map(i=>[i.title+' ('+i.by+', '+day(i.date)+')',i.link]),...al.map(a=>[a.title,a.link])];
 return{why:old?'unknown':why,nw,named,al,off,show:old?[]:show.slice(0,2)};
}
function drawCyber(){
 const t=T[lang],c=cyber(),lv={alert:'warn',off:'warn'}[c.why]||c.why,key=lang+c.why+c.show;
 if($('cyber').dataset.key==key)return;$('cyber').dataset.key=key;$('cyber').className='cy '+lv;
 $('cyber').replaceChildren(el('div','ct',el('span','cl',t.cyL),el('strong','ch',t.cy[c.why]),el('p','',t.cyP[c.why]),...(c.show.length?[el('ul','',...c.show.map(([x,u])=>el('li','',link(x,u))))]:[])),link(t.cyB,'#exp'));
}
let kind='all',onDay='',seek='',allRows=false;
const KIND={attack:'#f0554a',alert:'#4a8cf0',flaw:'#1fa38a',ai:'#b07cf0'};
const dayKey=d=>d.length==10?d:new Date(d).toLocaleDateString('en-CA');
const copyBtn=(label,text)=>{const b=btn('mc',async()=>{try{await navigator.clipboard.writeText(text);b.textContent=T[lang].copied;setTimeout(()=>b.textContent=label,2000)}catch{prompt(label,text)}},label);return b};
function events(){
 const t=T[lang];
 return[...(data.incidents||[]).filter(i=>i.kind=='cyber').map(i=>({k:'attack',name:i.title,date:i.date,by:i.by,link:i.link,tag:t.one[0],act:t.atkDo})),
  ...(data.alerts[lang]||[]).map(a=>{const m=a.major?'major':a.home?'home':'it';return{k:'alert',name:a.title.replace(/ security advisory(?= \()|^Bulletin de sécurité (?:de |d’)?/i,''),full:a.title,date:a.date||'',by:t.cccs,link:a.link,tag:t[m].replace(/\.$/,''),hot:a.major,act:t[m+'Do']}}),
  ...(data.exploited?.items||[]).map(x=>({k:'flaw',name:x.product.replace(/^(\S+) \1\b/,'$1'),id:x.cve,date:x.added,by:'CISA',link:'https://nvd.nist.gov/vuln/detail/'+x.cve,tag:x.ransomware?t.ransom:t.one[1],hot:x.ransomware,more:x.what,act:t.flawDo})),
  ...(data.ai||[]).map(a=>({k:'ai',name:a.by+(F()?' : ':': ')+a.title,date:a.date,by:a.by,link:a.link,id:a.id,tag:t.one[a.flaw?3:2],act:a.flaw?t.aiFlaw:t.aiDo}))].filter(e=>e.date).sort((a,b)=>dayKey(b.date).localeCompare(dayKey(a.date))||Object.keys(KIND).indexOf(a.k)-Object.keys(KIND).indexOf(b.k));
}
const sq=k=>{const e=el('i','sq');e.style.background=KIND[k];e.setAttribute('aria-hidden','true');return e};
function showEvent(e){
 const t=T[lang],d=$('detail'),name=e.full||e.name;
 d.replaceChildren(el('div','dh',el('h3','',name)),el('p','',sq(e.k),e.tag+' · '+day(e.date)+' · '+e.by),...(e.id?[el('p','',e.id)]:[]),...(e.more?[el('p','',e.more)]:[]),el('p','',e.act),
  el('div','df',link(t.official,e.link),copyBtn(t.copy,e.link),btn('',()=>d.close(),t.close)));
 d.setAttribute('aria-label',name);d.showModal();
}
function drawExp(){
 const t=T[lang],c=cyber(),all=events(),go=k=>()=>{kind=k;onDay='';seek=$('seek').value='';allRows=false;drawExp();$('log').scrollIntoView({block:'center'})};
 const sig=(n,s,label,f)=>btn('sig',f,el('span','sn',light(s),String(n)),el('span','',label)),q=data.incidents?c.nw.length:'?';
 $('sigs').replaceChildren(sig(q,c.why=='bad'?'down':c.nw.length?'problem':data.incidents?'up':'unknown',t.sig[0],go('attack')),
  sig(stale()?'?':c.named.length,stale()?'unknown':c.named.length?'down':'up',t.sig[1],()=>c.named.length?detail(c.named[0]):$('board').scrollIntoView()),
  sig(data.alerts[lang]?c.al.length:'?',!data.alerts[lang]?'unknown':c.al.length?'problem':'up',t.sig[2],go('alert')),
  sig(stale()?'?':c.off.length,stale()?'unknown':c.off.length>2?'down':c.off.length?'problem':'up',t.sig[3],()=>$('board').scrollIntoView()),
  sig(data.exploited?data.exploited.week:'?',!data.exploited?'unknown':data.exploited.week?'problem':'up',t.sig[4],go('flaw')));
 // Fourteen days of activity. Each day is a button that filters the log.
 const days=Array.from({length:14},(_,i)=>dayKey(new Date(Date.now()-(13-i)*864e5).toISOString())),by=days.map(d=>Object.keys(KIND).map(k=>all.filter(e=>e.k==k&&dayKey(e.date)==d).length)),top=Math.max(4,...by.map(n=>n.reduce((a,b)=>a+b)));
 $('days').setAttribute('aria-label',t.chart);
 $('days').replaceChildren(...days.map((d,i)=>{const say=day(d)+': '+Object.keys(KIND).map((k,j)=>by[i][j]+' '+t.kd[k].toLowerCase()).join(', '),bar=el('span','bar',...Object.keys(KIND).flatMap((k,j)=>{if(!by[i][j])return[];const e=el('i');e.style.background=KIND[k];e.style.height=by[i][j]/top*100+'%';return[e]})),
  b=btn('day',()=>{onDay=onDay==d?'':d;if(kind=='tools')kind='all';allRows=false;drawExp();$('days').children[i].focus()},bar,el('span','dl',String(+d.slice(8))));b.title=say;b.setAttribute('aria-label',say);b.setAttribute('aria-pressed',onDay==d);return b}));
 $('kinds').setAttribute('aria-label',t.expH);
 $('kinds').replaceChildren(...['all','attack','alert','flaw','ai','tools'].map((k,i)=>{const b=btn('chip',()=>{kind=k;allRows=false;if(k=='tools')onDay='';drawExp();$('kinds').children[i].focus()},...(KIND[k]?[sq(k)]:[]),t.kd[k]);b.setAttribute('aria-pressed',kind==k);return b}));
 $('sigs').hidden=$('soc').hidden=!!seek.trim()&&kind!='tools';
 $('seek').placeholder=t.seek;$('seek').setAttribute('aria-label',t.seek);$('seek').hidden=kind=='tools';
 if(kind=='tools'){
  $('logSay').textContent=t.resP;$('log').className='tools2';$('logMore').hidden=true;
  $('log').replaceChildren(...t.res.map(([a,u,p])=>el('li','ec',el('h3','',link(a,u)),el('p','',p),...(u.startsWith('feed-')?[copyBtn(t.feed,new URL(u,location.href).href)]:[]))));return}
 const w=flat(seek.trim()),l=all.filter(e=>(kind=='all'||e.k==kind)&&(!onDay||dayKey(e.date)==onDay)&&(!w||flat([e.name,e.id,e.full,e.more,e.tag].join(' ')).includes(w))),n=8,cut=l.length>n+1&&!allRows;
 $('logSay').textContent=t.count(l.length)+(onDay?' · '+day(onDay):'');$('log').className='';
 $('log').replaceChildren(...(cut?l.slice(0,n):l).map(e=>{const c=copyBtn(t.copy,e.link);c.setAttribute('aria-label',t.copy+': '+e.name);return el('li','er',btn('ev',()=>showEvent(e),el('span','ed',new Date(e.date.length==10?e.date+'T12:00':e.date).toLocaleDateString(loc(),{month:'short',day:'numeric'})),el('span','et'+(e.hot?' hot':''),sq(e.k),e.tag),el('span','en',e.name,...(e.id?[el('small','',e.id)]:[]))),c)}));
 $('logMore').hidden=l.length<=n+1;$('logMore').textContent=cut?t.more:t.less;
}

// ---- Step-by-step help. Each guide can be printed, or shared as a link such as /#help-locked.
const LEARN=()=>F()?'learn.html?lang=fr':'learn.html';
function showHelp(k){
 const t=T[lang],[h,steps,more=[]]=t.help[k],d=$('detail'),ph=k=='photos';
 // For threats over photos, the support line comes first and the special help links come before the fraud line.
 const body=()=>{const care=[el('p','care',t.care),...(ph?[el('p','care',t.kids)]:[])],own=more.map(m=>el('p','',link(...m))),cafc=[el('p','',link(...t.report)),el('p','',t.tel)];
  return[...(ph?care:[]),el('ol','',...steps.map(s=>el('li','',s))),...(ph?[...own,...cafc]:[...cafc,...own,...care])]};
 // Phones print pop-ups badly, so a plain copy of the steps waits on the page, visible only on paper.
 $('sheet').replaceChildren(el('h2','',h),...body(),el('p','',t.name+' · borealsentinel.ca'));
 d.replaceChildren(el('div','dh',el('h3','',h)),...body(),
  el('div','df',btn('',()=>print(),t.print),btn('',()=>d.close(),t.close)));
 d.setAttribute('aria-label',h);if(!d.open)d.showModal();d.scrollTop=0;
}
const fromHash=()=>{const k=location.hash.match(/^#help-(\w+)$/)?.[1];if(k&&Object.hasOwn(T[lang].help,k)){$('act').scrollIntoView();showHelp(k)}};
addEventListener('hashchange',fromHash);

// ---- Everything else
const no=x=>[el('li','',x?'—':T[lang].cant)];
// Long lists show four items until asked for more.
function list(id,items){const t=T[lang],u=$(id),cut=!full[id]&&items.length>5;u.replaceChildren(...(cut?items.slice(0,4):items),...(items.length>5?[el('li','',btn('',()=>{full[id]=!full[id];draw()},cut?t.more:t.less))]:[]))}
function draw(){
 const t=T[lang],col=lang=='fr'?' : ':': ';document.documentElement.lang=lang;document.title=t.title;$('form').replaceChildren(link(t.contactB,FORM));document.querySelectorAll('.by').forEach(e=>e.replaceChildren(t.by,link('Youssef Hojeij','https://www.linkedin.com/in/youssef-hojeij-22aa6466/'),' (LinkedIn)'));
 document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t[e.dataset.t]);$('lang').textContent=t.other;$('lang').lang=lang=='en'?'fr':'en';
 $('find').placeholder=t.find;$('find').setAttribute('aria-label',t.find);$('where').setAttribute('aria-label',t.where);
 $('nav').replaceChildren(...t.nav.map(([i,x])=>link(x,i=='learn'?LEARN():'#'+i)));
 $('helps').replaceChildren(...Object.keys(t.help).map(k=>btn('hb',()=>showHelp(k),t.help[k][0])));$('learn').replaceChildren(el('div','',el('h3','',t.learnH),el('p','',t.learnP)),link(t.learnB,LEARN()));
 $('cards').replaceChildren(...t.acts.map(([h,p,...l])=>el('div','',el('h3','',h),el('p','',p),...l.map(([a,u])=>el('p','',link(a,u))))));
 if(!data){$('head').textContent=failed?t.fail:'…';return}
 const I=Object.keys(data.services),off=data.official[lang],em=stale()?null:data.emergency[lang],al=data.alerts[lang],inc=data.incidents;
 const lead=b=>stale()?[]:I.filter(i=>sv(i).lead&&sv(i).lead.bad==b).slice(0,5).map(i=>[nm(i)+col+(sv(i).lead.net?t.netLead[sv(i).lead.net]:sv(i).lead.text?own(sv(i).lead.text):t.s.down),sv(i).url]);
 const bad=[...lead(true),...Object.keys(MAJOR).filter(k=>pw(k)>=MAJOR[k]).map(k=>[pn(k)+col+t.out(num(pw(k))),OUT[k]]),...(em||[]).filter(a=>a.severe).map(a=>[a.title+(a.area?' ('+a.area+')':''),'https://www.alertready.ca/']),...(al||[]).filter(a=>a.major&&since(a.date,168)).slice(0,2).map(a=>[a.title,a.link])];
 const watch=[...lead(false),...(data.ai||[]).filter(a=>!a.flaw&&since(a.date,72)).slice(0,2).map(a=>[a.by+col+a.title,a.link]),...(off||[]).filter(a=>a.pin&&since(a.date,720)).map(a=>[a.by+col+a.title,a.link]),...(inc||[]).filter(a=>a.kind!='cyber'&&since(a.date,24)).slice(0,3).map(a=>[a.by+col+a.title,a.link])];
 const miss=stale()||data.partial,n=bad.length+watch.length;
 $('head').textContent=n?t.things(n):miss?t.unsure:t.good;
 $('top').replaceChildren(...bad.map(([x,u])=>el('li','',el('b','','! '),link(x,u))),...watch.map(([x,u])=>el('li','',link(x,u))));
 tick();drawCyber();
 const p=Object.keys(MAJOR).map(pw),q='?';
 $('kpi').replaceChildren(...[[stale()?q:I.filter(i=>st(i)=='up').length+' / '+I.length,'#board'],[p.includes(null)?q:num(p.reduce((a,b)=>a+b,0)),'#m'],[off?off.length:q,'#gov'],[inc?inc.length:q,'#inc']].map(([v,u],i)=>{const a=link('',u);a.append(el('b','',String(v)),el('span','',t.k[i]));return a}));
 drawNet();drawBoard();drawMap();drawExp();
 $('emerg').className='box'+(em?.some(a=>a.severe)?' bad':'');
 $('emerg').replaceChildren(el('h3','',t.emH),...(em?em.length?em.slice(0,8).map(a=>el('p','',el('strong','',(a.severe?'! ':'')+a.title),' '+a.by+(a.area?'. '+t.until+a.area:''))):[el('p','s ok',t.emNone)]:[el('p','s unknown',t.cant)]),el('p','sub',t.emP+' ',link('alertready.ca','https://www.alertready.ca/')));
 list('official',off?.length?off.map(a=>el('li','',...(a.pin?[el('span','tag',t.pin),' ']:[]),link(a.title,a.link),el('p','',a.by+' · '+day(a.date)))):no(off));
 list('incidents',inc?.length?inc.map(a=>el('li','',link(a.title,a.link),el('p','',el('span','tag',t.kinds[a.kind]),' '+[a.by,day(a.date),...(a.where||[]).map(pn)].join(' · ')))):inc?[el('li','',t.noInc)]:no(inc));
}
// ---- Countdown. Updates come about every 6 minutes; after 20 without one we say so.
const EVERY=6*6e4,LATE=20*6e4;let asking=0;
function tick(){
 if(!data)return;
 const t=T[lang],age=Math.max(0,Date.now()-new Date(data.updated)),left=Math.ceil((EVERY-age)/1000),late=age>LATE,note=stale()?t.stale:late?t.late:data.partial?t.partial:'';
 $('dot').className=late?'bad':left>0?'ok':'due';$('ago').textContent=t.ago(Math.floor(age/6e4));$('ago').title=new Date(data.updated).toLocaleString(loc(),{dateStyle:'long',timeStyle:'short'});
 $('next').textContent=late?t.trouble:left>0?t.next(Math.floor(left/60)+':'+String(left%60).padStart(2,'0')):t.due;
 if($('notice').textContent!=note){$('notice').textContent=note;$('notice').hidden=!note}
 // Once an update is due, look for it twice a minute while the page is on screen.
 if(left<=0&&!document.hidden&&Date.now()-asking>3e4)refresh();
}
let wide=innerWidth;addEventListener('resize',()=>{if(data&&innerWidth!=wide){wide=innerWidth;drawBoard();drawMap()}});
$('find').oninput=e=>{query=e.target.value;if(data)drawBoard()};
$('detail').onclose=()=>$('sheet').replaceChildren();
$('detail').onclick=e=>{if(e.target==$('detail'))$('detail').close()};
$('logMore').onclick=()=>{allRows=!allRows;drawExp()};$('seek').oninput=e=>{seek=e.target.value;allRows=false;onDay='';if(data)drawExp()};
$('prov').onchange=e=>pick(e.target.value);$('all').onclick=()=>pick('');$('south').onclick=()=>{south=!south;drawMap()};
$('lang').onclick=()=>{lang=lang=='en'?'fr':'en';store.lang=lang;history.replaceState(null,'',lang=='fr'?'?lang=fr':location.pathname);draw()};
const load=async u=>{const r=await fetch(u,{cache:'no-cache'});if(!r.ok)throw 0;return r.json()};
async function refresh(){
 asking=Date.now();if($('detail').open)return;
 const had=data?.updated,map=geo;
 try{data=await load('data.json?'+Math.floor(Date.now()/3e4))}catch{failed=true}
 if(newer())return;
 if(!geo)try{geo=await load('map.json')}catch{}
 // Redraw only when something changed, so nobody loses their place.
 if(!data||data.updated!=had||geo!=map||stale())draw();
}
draw();fromHash();refresh();setInterval(tick,1000);
