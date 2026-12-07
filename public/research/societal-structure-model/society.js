/* Society as Settlement: data and interactions for /research/societal-structure-model/society.
   Ported from Lawrence Zhang's working framework (Dec 6, 2026). Plain script, no dependencies. */
(function () {
var FLAG = function (t) { return ' <span class="ss-flag">' + (t || 'contested') + '</span>'; };

/* ---------- The eight orders ---------- */
var O = [
{k:'M',inst:'Exchange',instWhy:'Trading what you have for what you need; gift-giving came before barter in most societies studied (Mauss 1925)',natural:'Natural seed; the price system is designed',prop:'Exchange',n:'Market',full:'Market and firm',center:'Exchange value: what others will pay',belongs:'Anyone with something to trade',success:'Profit, growth',gives:'Attachment to any one product, place or job',protects:'Property and freedom of contract',
 coord:'Price outside, command inside (Coase 1937)',allocates:'Goods, labor, capital, land, risk',comm:'Prices, advertising, brands, financial news',claim:'"People chose this freely"',commFail:'Misleading ads, bubbles fed by hype',
 decides:'Owners, boards, large investors',gate:'Capital: votes follow shares and spending',shut:'The poor, workers without a stake, the unbanked',voice:'Exit: buy elsewhere, quit',
 strong:'Many strangers, goods easy to define, knowledge scattered',fails:'Goods are hard to define, effects spill onto others, or loyalty is needed. Buying loyalty gives you mercenaries.',deal:'Gave up unregulated profit and the right to sell everything (votes, people, offices). Gained enforceable property and a mass of buyers.'},
{k:'S',inst:'Dominance and deference',instWhy:'Following a leader or trying to lead. Foragers actively level would-be bosses (Boehm 1999); the first states appear only c. 3500–3000 BC',natural:'Natural seed (rank, following a leader), designed scale: law, office and bureaucracy. The state is its largest form, a composite of command, force and narrative.',prop:'Command',n:'Command',full:'Command (its largest designed form is the state)',center:'Rule: who answers to whom, over a territory and its people',belongs:'Citizens and residents, by birth or admission',success:'Order, security, survival',gives:'Private force, part of income (tax), some liberty',protects:'Sovereignty and borders',
 coord:'Law, tax and bureaucracy, backed by a claimed monopoly on legitimate force (Weber 1919)',allocates:'Territory, justice, public goods, money, rights, redistribution',comm:'Laws, proclamations, official media, ceremonies',claim:'"Lawful, and done for the public"',commFail:'Propaganda that no one believes',
 decides:'Officials, legislators, party and donor networks',gate:'Citizenship, then elections, office and access',shut:'Non-citizens, residents without voice, regions far from the capital',voice:'Voice: vote, petition, protest',
 strong:'Public goods, defense, rules that bind everyone',fails:'It plans what it cannot see (Scott 1998), or a narrow elite captures it.',deal:'Gave up arbitrary power for credible commitment and cheaper credit; gave up religious uniformity for peace (1555, 1648). Gained tax compliance and loyalty.'},
{k:'A',inst:'Coalitional aggression and defense',instWhy:'Banding together to raid or to defend against raids; chimpanzees patrol borders (Wrangham and Peterson 1996)',natural:'Natural seed, designed scale',prop:'Force',n:'Force',full:'Force (armies, police, militias; violence used or defended against)',center:'The mission and the enemy',belongs:'Sworn soldiers',success:'Victory, or deterrence without war',gives:'Personal safety, choice, sometimes life',protects:'The unit and its honor',
 coord:'Command and drill, but above all small-group loyalty',allocates:'Organized violence: soldiers, weapons, supply',comm:'Orders, drill, parades, war propaganda',claim:'"Necessary for survival"',commFail:'Soldiers stop trusting the reports from the front',
 decides:'The officer corps',gate:'Rank and commission, once noble birth',shut:'Enlisted soldiers, and civilians who bear the costs of war',voice:'Loyalty; exit is desertion',
 strong:'Speed, tight linkage, life-or-death stakes',fails:'It governs (juntas), or soldiers stop believing in the outcome: the rear rank breaks first.',deal:'Gave up political power and plunder for pay, status and a monopoly on legitimate violence.'},
{k:'R',inst:'Meaning-making',instWhy:'Seeing intention behind events, telling stories, holding rituals; found in every known culture (Boyer 2001)',natural:'Natural seed, designed form',prop:'Narrative',n:'Narrative',full:'Narrative (faith, ideology, civil religion)',center:'The sacred: God, truth, or a creed',belongs:'Believers, by conversion or birth',success:'Salvation, a righteous life, a true society',gives:'Doubt, some desires, time and money',protects:'Doctrine and the freedom to practice it',
 coord:'Shared sacred belief, ritual and moral teaching. Secular creeds such as nationalism work the same way.',allocates:'Meaning, legitimacy, moral rules, charity',comm:'Scripture, sermons, ritual, sacred art',claim:'"Revealed and true"',commFail:'Scandal; ritual without belief',
 decides:'Clergy and hierarchy',gate:'Ordination, often limited by sex or lineage',shut:'Lay believers, women in many traditions, dissenters',voice:'Loyalty, or exit by schism',
 strong:'Holding very large groups of strangers together',fails:'It has no built-in feedback from results, so doctrine can drift far from reality.',deal:'In the West gave up coercion and political rule; gained free exercise and a moral voice. Schooling, marriage law and welfare were captured by the state.'},
{k:'C',inst:'Reciprocity and reputation',instWhy:'Returning favors and remembering who cheated, in groups small enough that everyone knows everyone',natural:'Natural',prop:'Community',n:'Community',full:'Community and norms',center:'A shared place and what its people hold in common',belongs:'Neighbors who stay',success:'A good local life, commons kept up',gives:'Privacy, some independence; conformity',protects:'Local custom and land',
 coord:'Reputation, reciprocity, gossip and graduated sanctions (Ostrom 1990)',allocates:'Commons, mutual aid, local order',comm:'Gossip, festivals, local talk',claim:'"This is how we do things here"',commFail:'Rumor and exclusion',
 decides:'Elders, old families, the long-settled',gate:'Long residence and reputation',shut:'Newcomers, migrants, those who break custom',voice:'Voice, then exit by moving away',
 strong:'Small, stable groups who will meet again',fails:'Scale and strangers; and conformity can crush its own members.',deal:'Gave up autonomy and local law for protection and market access; gained scale, lost control.'},
{k:'F',inst:'Kin attachment',instWhy:'Caring for and favoring relatives and children (Hamilton 1964)',natural:'Most natural',prop:'Family',n:'Family',full:'Family and kinship (the first order)',center:'Blood, marriage and the next generation',belongs:'Kin, by birth or marriage',success:'Children raised, the line continued',gives:'Self-interest toward kin',protects:'Its members, its home and its inheritance',
 coord:'Obligation, love, inheritance. The oldest order, built on instinct (kin selection, Hamilton 1964); the others borrow its language of fathers and brothers.',allocates:'Children, care, property over generations, the deepest trust',comm:'Stories, names, family tradition',claim:'"Our blood, our duty"',commFail:'Silence between generations',
 decides:'Household heads, historically fathers',gate:'Age, sex, birth order',shut:'Children, historically women, younger sons',voice:'Loyalty; exit is rare and costly',
 strong:'Deep trust, long horizons, care',fails:'Kin logic enters the state as nepotism, or trust stops at the family door (Banfield 1958).',deal:'Gave up feud, clan justice and control of children\'s marriage and labor; gained safety, schools and pensions. Insurance and teaching were captured by state and market, but never daily care.'},
{k:'G',inst:'Imitation and teaching',instWhy:'Copying skilled people and passing skills on, the core of cultural learning (Henrich 2016)',natural:'Mixed',prop:'Guild',n:'Guild',full:'Guilds, unions, professions',center:'A craft or occupation',belongs:'Trained practitioners',success:'Good work, a decent living, standing',gives:'Freedom to undercut fellow members',protects:'Standards and control of entry',
 coord:'Self-government by members: entry control, standards, bargaining, mutual insurance',allocates:'Skills, quality, wages, entry to trades',comm:'Certificates, trade journals, union newspapers',claim:'"Skilled and accountable to peers"',commFail:'Closed-shop language that outsiders cannot check',
 decides:'Masters, union leaders, professional boards',gate:'Licensing, seniority, membership',shut:'Outsiders, informal workers, the unlicensed',voice:'Voice: bargaining, strikes',
 strong:'Quality hard to judge, workers weak alone',fails:'It becomes a monopoly against outsiders; Ogilvie (2019) argues most European guilds did' + FLAG() + '.',deal:'Gave up price fixing and open conflict for legal recognition and licensing. Production and distribution were captured by the market.'},
{k:'K',inst:'Curiosity, plus a designed method',instWhy:'Wanting to know why. A weak instinct: people reason mostly to win arguments (Mercier and Sperber 2017), so method had to be designed',natural:'Mostly designed: a mixture of narrative, guild and method that became an order of its own once it added a new decision rule (claims must survive tests) and its own currency (recognition)',prop:'Inquiry',n:'Inquiry',full:'Inquiry (academy and science)',center:'Truth and knowledge',belongs:'Scholars who meet its standards',success:'Discovery and recognition',gives:'Comfortable beliefs; years of training',protects:'Freedom of inquiry',
 coord:'Peer judgment, publication, credentials; reputation is the reward (Merton 1942)',allocates:'Knowledge, credentials, training of elites',comm:'Journals, lectures, textbooks',claim:'"Checked by evidence and peers"',commFail:'Jargon, replication failures',
 decides:'Tenured faculty, editors, reviewers',gate:'Credentials and peer acceptance',shut:'Those without degrees; heterodox ideas',voice:'Voice: criticism, rival schools',
 strong:'Error-correction through open criticism',fails:'Credentials turn into signals, funders capture it, or the field shares one blind spot.',deal:'Gained autonomy (tenure, academic freedom) in return for training the state\'s and market\'s people; lost independence through funding.'}
];
var nm = function (k) { for (var i = 0; i < O.length; i++) if (O[i].k === k) return O[i].n; };

/* ---------- The inverted pyramid ---------- */
var LC = ['#1C3430', '#24463D', '#375D52', '#6B4A2F', '#B5482A'];
var M = {
treaty:['Treaties and diplomacy','Formal agreements between sovereign societies, kept by mutual interest.','The Peace of Westphalia (1648) set the rule that each state settles its own religion.','Nothing above enforces it; a treaty holds only while each side wants it to.'],
trade:['Trade','Exchange across borders, coordinated by prices and trade rules.','The WTO (1995) sets rules most countries follow for tariffs and disputes.','Trade wars and sanctions turn it into a weapon; nationalism closes it.'],
arbit:['Arbitration and international courts','Neutral bodies that settle disputes between societies or firms in different countries.','The International Court of Justice; trade arbitration panels.','Works only where parties accept the ruling; great powers often do not.'],
war:['War, the last resort','Organized violence between societies when nothing else settles the dispute.','The two world wars reset the whole international settlement.','Destroys capital, people and trust; its costs return for generations.'],
summit:['Summits and international law','Leaders meeting in public, and written law that frames what states may claim.','The G20; the UN Charter (1945).','Talk without enforcement; declarations that change nothing.'],
gmedia:['Global media','News and platforms that reach many societies at once.','International broadcasters; global social platforms.','Spreads misinformation across borders as fast as information.'],
creeds:['Shared creeds across borders','Beliefs that bind people in many societies: world religions, universal ideologies, human rights.','The Catholic Church and the umma; the Universal Declaration of Human Rights (1948).','A creed can unite across borders or set believers against their own state.'],
consti:['Constitution, law and taxation','The written settlement of who may decide what, enforced by courts and paid for by taxes.','The US Constitution (1787); the German Basic Law (1949).','A constitution on paper that power ignores; taxes that buy nothing people can see.'],
elect:['Elections and courts','Channels that let citizens remove rulers and check them by law. In the model, political voice.','Regular elections and independent courts.','Rigged votes and captured courts keep the form and lose the function.'],
cbank:['Central bank and corporatist bargaining','Money managed by a public body; wages and rules bargained between employers, unions and the state.','The Federal Reserve; Germany\'s codetermination.','Inflation erodes trust; bargaining that serves insiders shuts out the rest.'],
narr:['National narrative and civil religion','The shared story of who "we" are: flag, anthem, founding myths, national days.','Bellah\'s "civil religion" in the United States (1967).','A story that promises more than people get erodes belief (the legitimacy spiral); an exclusive story hardens borders.'],
psph:['The public sphere: mass media','The common space where orders and citizens argue in public (Habermas 1962).','Newspapers, broadcasting, now platforms.','Capture by owners or states; manipulation fakes the voice it claims to carry.'],
price:['Price (Market)','How much others will pay tells producers what is valued.','Commodity markets; wages; stock prices.','Ignores spillovers and people without money.'],
command:['Command (Command, Force)','An order from above, backed by rank and sanctions.','A ministry\'s directive; a military chain of command.','Knowledge at the bottom never reaches the top.'],
vote:['Vote (Command, Guild)','Counted preferences decide rulers and rules.','Elections; union ballots.','Ignores how strongly people care; minorities can be outvoted forever.'],
belief:['Shared belief (Narrative)','What is sacred and right binds people who never meet.','Doctrine, vows, moral teaching.','No built-in feedback from results.'],
rep:['Reputation (Community)','What neighbors say about you decides your standing.','Village norms; online ratings.','Fails among strangers; can crush the unconventional.'],
kin:['Kin obligation (Family)','Duties owed by blood and marriage.','Inheritance, care for parents, family firms.','Stops at the family door; becomes nepotism in office.'],
barg:['Collective bargaining (Guild)','Organized sides negotiate a rate or rule.','Union contracts; professional fee scales.','Serves insiders; outsiders pay.'],
peer:['Peer judgment (Inquiry)','Competent peers decide what counts as true or good work.','Peer review; licensing exams.','Peers can share one blind spot; credentials become signals.'],
ads:['Advertising and brands (Market)','Telling buyers what exists and why to want it.','Brands, campaigns, financial news.','Misleading claims; hype that feeds bubbles.'],
lawc:['Law and proclamation (Command)','Publishing rules and acts in the state\'s own name.','Official gazettes, speeches, ceremonies.','Propaganda nobody believes.'],
parade:['Drill and parades (Force)','Showing discipline and strength to members and to the public.','Military parades; war reporting.','Soldiers stop trusting the reports from the front.'],
ritual:['Ritual and scripture (Narrative)','Repeated acts and sacred texts that make belief visible.','Sermons, liturgy, festivals.','Ritual without belief; scandal.'],
gossip:['Gossip and festivals (Community)','Talk that spreads reputation, and gatherings that renew belonging.','Market days, local fairs, neighborhood groups.','Rumor and exclusion.'],
stories:['Family stories and names (Family)','Who we come from and what we owe.','Genealogies, family names, holiday traditions.','Silence between generations.'],
certs:['Certificates and trade journals (Guild)','Proof of skill, and talk among practitioners.','Licenses, union newspapers.','Jargon that outsiders cannot check.'],
journ:['Journals and lectures (Inquiry)','Findings published for peers to check.','Scientific journals, textbooks.','Replication failures; findings locked away from the public.'],
hier:['Hierarchy and contracts inside','Firms and agencies use command inside because using the market for every task costs too much (Coase 1937).','Job roles, budgets, reporting lines.','Bureaucracy that serves itself.'],
member:['Membership rules and a mission story','Who may join, and the story of why the organization exists.','A firm\'s mission, a regiment\'s history, a parish\'s patron saint.','A mission no one believes; rules that keep good people out.'],
between:['Contracts, competition and federations','How organizations deal with each other: deals, rivalry, alliances of like units.','Supply contracts; union federations; church dioceses.','Cartels against outsiders; endless disputes.'],
memos:['Internal memos, sermons and team rituals','How an organization speaks to its own members.','All-hands meetings; Sunday sermons; morning parade.','Messages that contradict what members see.'],
brands:['Brands and reputations','How an organization speaks to outsiders.','A firm\'s brand; a university\'s name.','A reputation that outlives the quality behind it.'],
evl:['Exit, voice or loyalty','When unhappy, a person can leave, speak up, or stay and endure (Hirschman 1970).','Changing jobs; voting; staying in a church through a scandal.','Without exit or voice, discontent builds silently until it breaks.'],
inst:['Instincts','The drives orders build on: kin love, reciprocity, self-interest, conscience.','Kin selection (Hamilton 1964); tit-for-tat reciprocity.','Orders that fight human instinct need constant force to hold.'],
speech:['Speech, example and imitation','How one person spreads belief and practice to others.','Word of mouth; role models.','Imitation also spreads panic and error.']};
var L = [
['Multi-society entities','Several societies, up to billions','EU, UN, NATO, WTO, world religions, global markets',['treaty','trade','arbit','war'],['summit','gmedia','creeds'],['Security between societies','Rules for trade, money and standards','Spreading beliefs and ideas','Absorbing exported costs: migration, climate, refugees'],'trust, openness, hostility to outsiders',
 ['Built from societies that keep their own sovereignty, so it rules only by consent or by a leading power.','Members trust each other and gain more inside than outside.','Members\' narratives turn hostile, or the leading power stops paying. Example: the strains on the EU around Brexit (2016–20).']],
['Society','A people and territory under one settlement','The state as overseer, a constitution, a shared identity',['consti','elect','cbank'],['narr','psph'],['Settling the treaties between orders','Defense and internal order','Deciding who belongs','Redistribution and public goods','Legitimacy, and oversight of the overseer'],'who decides, rent, political voice, belief, exported costs',
 ['The layer where the orders\' treaties are written down and enforced.','The treaties are credible, and the people shut out of power still see the settlement working.','The legitimacy spiral, capture by one order, or civil war. Example: Weimar Germany, where army, parties, unions and paramilitaries never settled.']],
['Institutions and orders','The eight orders at national scale','Markets, ministries and courts, armed forces, churches, civil society, kin networks, professions and unions, universities',['price','command','vote','belief','rep','kin','barg','peer'],['ads','lawc','parade','ritual','gossip','stories','certs','journ'],['Capital and goods (Market)','Rule, justice and public goods (Command)','Defense and coercion (Force)','Meaning (Narrative)','Commons (Community)','Care and inheritance (Family)','Skills and licensing (Guild)','Knowledge and credentials (Inquiry)'],'allocation efficiency, transmission cost and belief, one per order',
 ['Each order gathers its organizations around one center and speaks with one voice at national scale.','Each order stays in the sectors it fits and keeps its treaties.','One order overreaches into a sector it does not fit. Example: Soviet planning, the state holding the production of goods.']],
['Organizations','20 to 10,000 people','Firm, agency, regiment, congregation, village, clan, union local, school',['hier','member','between'],['memos','brands'],['Producing the actual goods, services, worship, defense and teaching','Employing and training people','Turning each order\'s rules into daily practice','Dealing with other orders daily: a firm hires graduates, pays tax, bargains with a union'],'boundary friction, cost of voice',
 ['Each organization belongs to one order but lives among all of them.','Its contracts and mission keep members working together.','Bankruptcy, mutiny, schism or strike: one cell of the system breaking.']],
['Individuals','One person, many memberships','Mind, heart and will',['evl','inst'],['speech'],['Labor and effort','Belief and loyalty','Ideas and voice','Care and the next generation','Weighting the centers: each person\'s identity'],'divergence, human capital, effort',
 ['The source of every flow: effort, surplus, belief and ideas all start here.','A person\'s centers align: work, family, faith and nation ask compatible things.','Anomie, Durkheim\'s word for life without shared norms (1897): people drift back to kin, or to whoever offers a new center.']]];

/* ---------- The 36 treaties ---------- */
var TY = {sep:'Separation',sub:'Subordination',bar:'Bargaining',abs:'Capture',self:'Within one order'};
var P = [
['M','S','bar','Property for taxes','1215 · 1688 · 1890 · 1933','Rulers protect property and enforce contracts; owners pay taxes and accept rules. Magna Carta (1215) was barons, not merchants, limiting royal levies. After 1688 Parliament controlled taxation; North and Weingast (1989) read this as a credible commitment that cut borrowing costs' + FLAG() + '. Later borders: antitrust (Sherman Act 1890) and the New Deal (1933–39).'],
['M','A','sep','Supplies, not loyalty','15th c. · 1618–48 · 1961','Armies were once businesses: Italian condottieri and Thirty Years\' War entrepreneurs such as Wallenstein raised regiments for profit. After 1648 states built standing armies and paid soldiers directly, keeping markets for supplies only. Eisenhower\'s 1961 warning about the military-industrial complex marks the border that remains.'],
['M','R','sep','Interest and the sabbath','1139 · 1545 · 1905','The Church condemned usury (Second Lateran Council 1139) and taught a just price. Calvin accepted moderate interest in a 1545 letter, and lending slowly left theology\'s jurisdiction; Islamic finance still builds contracts around the ban on riba. Weber (1905) argued Protestant ethics fed capitalism' + FLAG() + '.'],
['M','C','bar','Enclosure and the double movement','c.1750–1830 · 1944 · 1990','Markets turn land and labor into commodities; communities push back. English parliamentary enclosure privatized commons, mostly between about 1750 and 1830. Polanyi called the cycle a double movement. Ostrom showed many commons were run well by neither state nor market. Settlement: zoning, local ownership, co-ops, land trusts.'],
['M','F','sep','Household and firm','1833 · 1983','Production once happened inside households. Industry pulled work into firms, and families and reformers fought over who could be sent: Britain\'s Factory Act 1833 limited child labor. Walzer\'s blocked exchanges wall off what money may not buy: spouses, children, votes.'],
['M','G','abs','Production captured','1776 · 1791 · 1935','The market captured production and distribution from the guilds; the guild did not lose a contest so much as see its functions move. Merchants moved work to the countryside, factories deskilled crafts, and states abolished guild privileges (France 1791, Prussia 1810–11). Unions rose in their place (US Wagner Act 1935). What guilds kept is control of entry where buyers cannot judge quality, as in medicine and law, now through state licensing.'],
['M','K','bar','Patents for disclosure','1474 · 1624 · 1980','Inventors get a temporary monopoly in exchange for publishing how the thing works (Venice 1474, England\'s Statute of Monopolies 1624). The Bayh-Dole Act 1980 let US universities patent federally funded research. The open border: open science against proprietary secrecy.'],
['S','A','sub','Civilian control','133–27 BC · 1957','Whoever commands violence can take the state. In Rome\'s late Republic legions followed their generals rather than the Senate. The modern deal (Huntington 1957): officers stay out of politics and receive autonomy, budget and honor.'],
['S','R','sep','Church and state','1122 · 1555 · 1648 · 1791 · 1905','The Investiture Controversy ended in the Concordat of Worms (1122). The Peace of Augsburg (1555) let each ruler choose his realm\'s faith; Westphalia (1648) widened it. The US First Amendment (1791) and France\'s 1905 law built walls. Faith gains free exercise, gives up coercion and rule.'],
['S','C','bar','Federalism and subsidiarity','1929–33 · 1931 · 1998','States find local life illegible and try to standardize it (Scott 1998); communities defend self-rule. Settlements: federalism, municipal charters, subsidiarity (Quadragesimo anno 1931). The failure case is Soviet collectivization (1929–33).'],
['S','F','sub','Law over clan','early medieval · 19th–20th c.','States outlaw blood feud and replace kin justice with courts. Kin keep trying to capture office, which Fukuyama (2011) calls repatrimonialization. Later the welfare state captured care, schooling and old-age insurance.'],
['S','G','bar','Corporatism','1926 · 1933 · 1951 · 1984','Medieval rulers chartered guilds; modern states bargain with unions and employers. Germany\'s codetermination (1951, 1976) seats workers on boards. Fascist Italy (1926) and Nazi Germany (1933) replaced free unions with state bodies. The British miners\' strike (1984–85) shows the opposite settlement.'],
['S','K','bar','Funding for freedom','605–1905 · 1810 · 1930s','Humboldt\'s University of Berlin (1810) set the model: the state pays and professors teach and research freely. Breaches: Lysenkoism in Soviet biology and "German Physics" in the 1930s. China\'s imperial examinations (605–1905) show the state using a knowledge test to recruit officials.'],
['A','R','bar','Holy war and just war','989 · 1095 · c.1120','The Church both restrained and sanctified war: the Peace of God (989) protected clergy and peasants, while the First Crusade (1095) and the Templars fused faith and arms. Augustine and Aquinas set just-war limits. Today: chaplains and conscientious objection.'],
['A','C','abs','From militia to conscript','1793 · 1914–16','Local militias once defended their own places. The levée en masse (1793) made the whole nation the army. Britain\'s Pals battalions (1914) enlisted whole towns together and lost them together on the Somme (1916).'],
['A','F','abs','Sons for the state','1948 · conscription era','Conscription takes sons, and the army replaces the family with the unit. Shils and Janowitz (1948) found Wehrmacht soldiers fought for their primary group more than for ideology. Settlement: exemptions for sole sons, pensions, veterans\' benefits.'],
['A','G','bar','Veterans as a bloc','1918–23 · 1944','Demobilized soldiers organize. The Freikorps helped destabilize Weimar; the American Legion pushed the GI Bill (1944), which sent millions to college.'],
['A','K','abs','Mobilized science','1942–46 · 1945 · 1958','The Manhattan Project drafted physics into the war. Its scientists\' Franck Report (June 1945) urged a demonstration before using the bomb on a city; it was not followed. ARPA (1958) made military research permanent.'],
['R','C','abs','The parish','medieval to modern','In much of Christian Europe the parish was the community: baptism, marriage, feast days, poor relief. Narrative supplies the norms; local custom bends doctrine back.'],
['R','F','bar','Marriage law','11th–12th c. · 1215 · 2020','The Church set marriage rules: consent of both spouses, bans on cousin marriage (cut back at Lateran IV, 1215) and clerical celibacy. Henrich (2020) argues these rules broke up European clans' + FLAG() + '.'],
['R','G','abs','Patron saints and Rerum Novarum','medieval · 1891','Medieval guilds were also religious brotherhoods with patron saints and funeral funds. Leo XIII\'s Rerum Novarum (1891) backed workers\' associations, which grew Catholic trade unions.'],
['R','K','sep','Separate magisteria','c.1088 · 1633 · 1925 · 1997','The sharpest rivalry, because narrative and inquiry claim the same sector: explaining the world and certifying what is true. They validate claims differently: revelation and tradition against evidence and peer review. Clashes include Galileo (1633) and the Scopes trial (1925). Gould\'s "non-overlapping magisteria" (1997) proposes the treaty, contested from both sides.'],
['C','F','bar','Honor and neighbors','1958','Communities police families through gossip, honor and marriage norms; families depend on neighbors in hard times. Where families trust only kin, Banfield (1958) found "amoral familism".'],
['C','G','abs','The guild town','12th–16th c.','Many medieval towns were run by their guilds, and citizenship and guild membership overlapped. Later versions: company towns and union towns.'],
['C','K','bar','Local knowledge vs expertise','1998','Experts bring general rules; communities hold practical local knowledge (Scott\'s mētis). Settlement: extension services and participatory research.'],
['F','G','abs','Hereditary trades','medieval to modern','Guilds often admitted masters\' sons and widows on easy terms while outsiders paid more. Union seniority and family hiring echo it.'],
['F','K','bar','Merit vs inheritance','605–1905 · today','Families invest in schooling to pass on status; academies certify merit, but credentials get inherited too. Legacy admissions keep the dispute alive. This is the link to the economics of education project.'],
['G','K','abs','Licensed professions','1847 · 1910','Professions fuse guild control with academic credentials. The AMA (1847) and the Flexner Report (1910) tied medical licensing to university training. Gain: quality. Cost: entry barriers and higher prices.'],
['M','M','self','Competition and contracts','','Firms coordinate through prices, contracts, mergers and standards bodies, and sometimes cartels, which the state then polices.'],
['S','S','self','Diplomacy, then war','1648 · 1945','States coordinate by treaties, alliances and international organizations; when that fails, by war. Tilly (1975): war made the state, and the state made war.'],
['A','A','self','Laws of war','1864 · 1899–1907','Even enemies share rules: the Geneva Convention (1864), the Hague Conventions (1899, 1907), truces and surrender customs.'],
['R','R','self','Councils and schisms','325 · 1054 · 1517','Faiths coordinate through councils (Nicaea 325) and split through schisms (1054, 1517). Where many denominations compete, they tend to moderate one another.'],
['C','C','self','Nested commons','1990','Villages federate, intermarry and meet on market days. Ostrom\'s design principles include nested enterprises.'],
['F','F','self','Marriage alliances and feud','','Families coordinate through marriage, dowry and clan; conflict is settled by feud or by compensation such as wergild.'],
['G','G','self','Federations and solidarity','1955','Unions and guilds federate (AFL-CIO merger 1955), strike in sympathy, and recognize each other\'s qualifications.'],
['K','K','self','Peer review','1665 · 1942','Scholars coordinate through journals (the first in 1665), citation and peer review. Merton\'s norms: shared findings, judged by evidence, organized skepticism.']];

var $ = function (id) { return document.getElementById(id); };

/* Pyramid */
function pyramid() {
  var root = $('ss-pyr'), det = $('ss-pdet'), hint = $('ss-phint'); if (!root) return;
  var chips = function (ids) { return ids.map(function (id) { return '<li><button type="button" class="ss-mk" data-m="' + id + '" aria-pressed="false">' + M[id][0] + '</button></li>'; }).join(''); };
  root.innerHTML = L.map(function (p, i) { var a = i * 7, b = (i + 1) * 7;
    return '<button type="button" class="ss-trap" aria-expanded="false" aria-controls="ss-pdet" data-l="' + i + '" style="background:' + LC[i] + ';clip-path:polygon(' + a + '% 0,' + (100 - a) + '% 0,' + (100 - b) + '% 100%,' + b + '% 100%);padding-inline:calc(' + b + '% + 6px)"><b>' + p[0] + '</b><span>' + p[1] + '</span></button>'; }).join('');
  var cur = null;
  var close = function () { det.hidden = true; hint.hidden = false; root.querySelectorAll('.ss-trap').forEach(function (t) { t.setAttribute('aria-expanded', 'false'); }); cur = null; };
  root.addEventListener('click', function (e) {
    var t = e.target.closest('.ss-trap'); if (!t) return; var i = +t.dataset.l;
    if (cur === i) { close(); return; } cur = i; var p = L[i];
    root.querySelectorAll('.ss-trap').forEach(function (x) { x.setAttribute('aria-expanded', String(+x.dataset.l === i)); });
    det.style.setProperty('--c', LC[i]);
    det.innerHTML = '<h3>' + p[0] + '</h3><p class="small">' + p[1] + '. For example: ' + p[2] + '.</p>' +
      '<div class="ss-pdg"><div><span class="ss-k">Coordinates by (select one)</span><ul class="ss-mks">' + chips(p[3]) + '</ul><span class="ss-k">Communicates by (select one)</span><ul class="ss-mks">' + chips(p[4]) + '</ul><div class="ss-mdet" hidden></div></div>' +
      '<div><span class="ss-k">Functions</span><ul>' + p[5].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul><span class="ss-k">In the structure model</span><p>' + p[6] + '</p></div></div>' +
      '<div class="ss-pdg"><div><span class="ss-k">How it is built</span><p>' + p[7][0] + '</p></div><div><span class="ss-k">Holds when</span><p>' + p[7][1] + '</p></div><div><span class="ss-k">Fails when</span><p>' + p[7][2] + '</p></div></div>';
    det.hidden = false; hint.hidden = true;
  });
  det.addEventListener('click', function (e) {
    var b = e.target.closest('.ss-mk'); if (!b) return; var md = det.querySelector('.ss-mdet'), on = b.getAttribute('aria-pressed') === 'true';
    det.querySelectorAll('.ss-mk').forEach(function (m) { m.setAttribute('aria-pressed', 'false'); });
    if (on) { md.hidden = true; return; }
    var m = M[b.dataset.m]; b.setAttribute('aria-pressed', 'true');
    md.innerHTML = '<h4>' + m[0] + '</h4><div class="ss-pdg"><div><span class="ss-k">What it is</span><p>' + m[1] + '</p></div><div><span class="ss-k">Example</span><p>' + m[2] + '</p></div><div><span class="ss-k">When it fails</span><p>' + m[3] + '</p></div></div>';
    md.hidden = false;
  });
}

/* Orders: eight cards, one detail panel */
function orders() {
  var g = $('ss-orders'), d = $('ss-odet'); if (!g) return;
  g.innerHTML = O.map(function (o) { return '<button type="button" class="ss-ord" data-k="' + o.k + '" aria-pressed="false" aria-controls="ss-odet"><b>' + o.n + '</b><span>' + o.center + '</span></button>'; }).join('');
  var row = function (a, b) { return '<dt>' + a + '</dt><dd>' + b + '</dd>'; };
  var cur = null;
  g.addEventListener('click', function (e) {
    var b = e.target.closest('.ss-ord'); if (!b) return; var k = b.dataset.k;
    g.querySelectorAll('.ss-ord').forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.k === k && cur !== k)); });
    if (cur === k) { cur = null; d.hidden = true; return; } cur = k;
    var o = O.filter(function (x) { return x.k === k; })[0];
    d.innerHTML = '<h3>' + o.full + '</h3><p class="ss-cen">Organizes around ' + o.center.charAt(0).toLowerCase() + o.center.slice(1) + '</p>' +
      '<div class="ss-pdg">' +
      '<div><span class="ss-k">Its natural seed</span><dl>' + row('Instinct', o.inst) + row('What it pushes people to do', o.instWhy) + row('How natural', o.natural) + '' + '</dl><span class="ss-k">Its center</span><dl>' + row('Who belongs', o.belongs) + row('Success means', o.success) + row('Asks members to give up', o.gives) + row('Will fight to protect', o.protects) + '</dl></div>' +
      '<div><span class="ss-k">How it coordinates</span><dl>' + row('Rule', o.coord) + row('Allocates', o.allocates) + row('Unhappy members', o.voice) + '</dl><span class="ss-k">How it communicates</span><dl>' + row('Channel', o.comm) + row('Claim', o.claim) + row('When it fails', o.commFail) + '</dl></div>' +
      '<div><span class="ss-k">The gate to power</span><dl>' + row('Who decides', o.decides) + row('Gate', o.gate) + row('Shut out', o.shut) + '</dl><span class="ss-k">Fit</span><dl>' + row('Strong when', o.strong) + row('Fails when', o.fails) + row('Its settlements', o.deal) + '</dl></div>' +
      '</div>';
    d.hidden = false;
  });
}

/* Treaties: lower-triangle table */
function treaties() {
  var g = $('ss-grid'), d = $('ss-tdet'); if (!g) return;
  var get = function (a, b) { return P.filter(function (p) { return (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a); })[0]; };
  var h = '<div class="ss-gh"></div>' + O.map(function (f) { return '<div class="ss-gh">' + f.n + '</div>'; }).join('');
  O.forEach(function (r, i) {
    h += '<div class="ss-gr">' + r.n + '</div>';
    O.forEach(function (c, j) {
      if (j > i) { h += '<div></div>'; return; }
      var p = get(r.k, c.k);
      h += '<button type="button" class="ss-cell t-' + p[2] + '" data-k="' + p[0] + p[1] + '" aria-pressed="false">' + p[3] + '</button>';
    });
  });
  g.innerHTML = h;
  var show = function (k) {
    var p = P.filter(function (x) { return x[0] + x[1] === k; })[0]; if (!p) return;
    g.querySelectorAll('.ss-cell').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === k)); });
    d.className = 'ss-tdet t-' + p[2];
    var who = p[0] === p[1] ? nm(p[0]) + ' with ' + nm(p[0]) : nm(p[0]) + ' and ' + nm(p[1]);
    d.innerHTML = '<h3>' + p[3] + '</h3><p class="small">' + who + ' · ' + TY[p[2]] + (p[4] ? ' · ' + p[4] : '') + '</p><p>' + p[5] + '</p>';
  };
  g.addEventListener('click', function (e) { var b = e.target.closest('.ss-cell'); if (b) show(b.dataset.k); });
  show('MS');
}

/* Phone layout labels for stacked tables */
function stacks() {
  document.querySelectorAll('.ss .stack').forEach(function (t) {
    var hs = [].map.call(t.querySelectorAll('thead th'), function (x) { return x.textContent; });
    t.querySelectorAll('tbody tr').forEach(function (tr) { [].forEach.call(tr.cells, function (c, i) { c.dataset.l = hs[i] || ''; }); });
  });
}

var init = function () { pyramid(); orders(); treaties(); stacks(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
