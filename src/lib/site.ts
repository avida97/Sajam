// Adresa sajta i kontakt imejl (domen izabran 23. 12. 2026). Ako se domen promeni, menja se samo ovde.
export const SITE_URL = "https://sajamonline.com";
export const CONTACT_EMAIL = "kontakt@sajamonline.com";

// Ko upravlja sajtom (pravne stranice). Odluka V 23. 12. 2026: fizičko lice, samo ime.
export const OPERATOR_NAME = "Vida Antonijević";

// Nalozi na mrežama (Instagram i Facebook, 23. 12. 2026). LinkedIn sklonjen dok se ne otvori.
export const SOCIAL_LINKS = {
  instagram: "https://www.instagram.com/sajamonline/",
  facebook: "https://www.facebook.com/profile.php?id=61597704972588",
};

// Dok je sajt privatan (odluka V), pretraživači ne smeju da ga indeksiraju. Na lansiranju se u
// Vercel-u doda promenljiva SAJAM_JAVNO=1 i robots.txt, sitemap i meta oznake se same otvore.
export const SITE_PUBLIC = process.env.SAJAM_JAVNO === "1";

export const SITE_NAME = "Sajam";
export const SITE_DESCRIPTION = "Kupuj i prodaj knjige, muziku, igre, mange, stripove i opremu.";
