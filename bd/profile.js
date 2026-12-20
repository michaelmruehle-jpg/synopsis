/* BD-specific editorial emphasis; shared master data remains unchanged. */
(()=>{const d=window.PORTFOLIO_DATA;
Object.assign(d.variants.default,{
 label:"Healthcare-Kommunikation, Graphic Design & Digital Marketing",
 eyebrow:"Kommunikationsdesigner und Diplom-Biologe",
 headline:"Medizinische Inhalte verständlich gestalten.",
 lead:"Seit 2012 gestalte ich Print- und Digitalmedien, vor allem für Kunden aus Medizin, Pharma, Wissenschaft und Industrie. Zu meiner Arbeit gehören medizinische Fachkommunikation, Corporate Design und die Gestaltung von Marketingmaterialien für verschiedene Zielgruppen.",
 usp:"Mein Biologiestudium am KIT hilft mir bis heute bei der Arbeit als Designer. Ich kann mich gut in medizinische und technische Fachthemen einarbeiten und sie für unterschiedliche Zielgruppen verständlich aufbereiten. Die Zusammenarbeit mit Marketingteams, Fachkollegen und externen Dienstleistern kenne ich aus meiner bisherigen Arbeit. Bei BD möchte ich diese Erfahrung einbringen und mich im digitalen Kampagnenmarketing weiterentwickeln.",
 tags:["Healthcare & Life Sciences","Graphic Design · Adobe CC","Corporate Design & Kampagnen","Digital Marketing & Web","Video & Motion Design","Fachkommunikation & Content Creation"],
 categories:["brand","science","motion","web","print","learning","ai"],
 atsSummary:"Kommunikationsdesigner und Diplom-Biologe (KIT, 1,0 mit Auszeichnung) mit Berufserfahrung seit 2012 in Healthcare-Kommunikation, Corporate Design, Print- und Digitalmarketing, Content Creation, Web und Motion Design. Mitwirkung an Marketingkampagnen für ärztliche Zielgruppen bei Scherer; langjährige medizinisch-wissenschaftliche Fachkommunikation bei convergo. Adobe Photoshop, Illustrator, InDesign, Premiere Pro, After Effects, Blender und WordPress."
});
const by=c=>d.skills.find(s=>s.category===c);
Object.assign(by("brand"),{title:"Graphic Design & Marketing",short:"Corporate Design, Kampagnen und Content",detail:"Bei convergo und Scherer setzte ich CI-konforme Print- und Digitalmedien, Key Visuals und Kampagneninhalte um. Bei Scherer arbeitete ich im Team an Kampagnen und Webinhalten für ärztliche Zielgruppen."});
Object.assign(by("science"),{title:"Healthcare & Life Sciences",short:"Medizinische Fachinhalte verständlich gestalten",detail:"Diplom-Biologie (KIT, 1,0) und langjährige Praxis in medizinischer und pharmazeutischer Fachkommunikation. Infografiken, Erklärmedien und Fachpublikationen für unterschiedliche Zielgruppen."});
Object.assign(by("web"),{title:"Digital Marketing & Web",short:"Websites, Social Media und digitale Inhalte",detail:"WordPress-Projekte, Webgrafiken, Social-Media-Kampagnen und Reels, responsive Gestaltung sowie Abstimmung mit externen Dienstleistern."});
Object.assign(by("art"),{title:"Illustration & Infografik",short:"Visuelle Erklärung komplexer Inhalte",detail:"Freie und berufliche Illustration, medizinische Fachgrafiken, Vektorgrafik und Editorial Design."});
const order=["brand","science","motion","web","learning","ai","art"];
for(const k of ["skills","software"])d[k].sort((a,b)=>order.indexOf(a.category)-order.indexOf(b.category));
const artSoftware=d.software.find(s=>s.category==="art");artSoftware.title="Illustration & Infografik";artSoftware.detail="Vektorgrafik, visuelle Erklärung, Editorial-Illustration und Bildgestaltung.";
const scherer=d.experience.find(s=>s.org.includes("Scherer"));
scherer.short="Corporate Design, Digital Marketing, Social-Media-Kampagnen, Webdesign und Video-Postproduktion.";
scherer.extra+=" Im Team Mitwirkung an Marketingkampagnen für ärztliche Zielgruppen sowie Gestaltung und Pflege zugehöriger Webinhalte.";
d.projects=d.projects.filter(p=>p.category!=="art"&&p.category!=="ai").map(p=>p.category==="print"?{...p,title:"Fachjournale, Broschüren und Printproduktion",meta:"Editorial · convergo / Scherer",desc:"Fach- und Mitgliederpublikationen, Informationsbroschüren, Corporate-Design-Layouts und Druckmedien.",extra:"Alpha1-Mitgliederjournal, Corporate Publishing und Forschungs-Roll-ups."}:p.category==="science"?{...p,title:"Medizinische Fachgrafiken und Informationsmedien",meta:"Healthcare · Wissenschaftskommunikation",desc:"Medizinische Infografiken, Visualisierung medizinischer Systeme und interaktive Informationsangebote.",extra:"Referenzen u. a. Xenios, Sobi, Takeda, Alpha1 Deutschland und KIT."}:p.category==="brand"?{...p,title:"Healthcare-Marketing und digitale Kampagneninhalte",desc:"Corporate Design, Key Visuals, Webinhalte und Social-Media-Materialien für Gesundheitsmarken; Mitarbeit an Kampagnen für ärztliche Zielgruppen."}:p).sort((a,b)=>["science","brand","motion","print","web","learning"].indexOf(a.category)-["science","brand","motion","print","web","learning"].indexOf(b.category));
d.basics.careerInterest="Healthcare-Kommunikation, Content Creation und weitere Erfahrung im digitalen Kampagnenmarketing.";
d.basics.availability="Ich freue mich auf ein persönliches Gespräch mit dem BD-Team. Von Karlsbad aus ist der Standort Karlsruhe für mich gut erreichbar. Ich bin sowohl für eine Vollzeitstelle als auch für ein Teilzeitmodell offen.";
// BD-only punctuation normalisation; year spans retain their meaning.
for(const list of [d.experience,d.education])for(const entry of list){
 if(typeof entry.period==="string")entry.period=entry.period.replace(/\s+[–—]\s+/g," bis ");
 if(typeof entry.role==="string")entry.role=entry.role.replace(/\s+[–—]\s+/g,": ");
 if(typeof entry.org==="string")entry.org=entry.org.replace(/\s+[–—]\s+/g,", ");
}
})();