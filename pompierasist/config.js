/*
 * Formularul PompierASIST: textele, întrebările și adresa scriptului Google.
 * Tipuri de câmp: text, textarea, choice (o variantă), rating (1–5 stele + „Nu am folosit”).
 * showIf: câmpul apare doar dacă alt câmp are una dintre valorile date.
 */
var TIP_PROBLEMA = 'O problemă în aplicație';
var TIP_INFO = 'O informație greșită sau care lipsește';
var TIP_PROPUNERE = 'O propunere de îmbunătățire';

// Modulele din meniul principal al aplicației (aceleași denumiri ca pe ecran).
var MODULE = [
  'Caracteristicile Focarului Inițial (cauze incendiu)',
  'GMU – Ghidul Măsurilor de Urgență',
  'Ruta spre locație (coordonate prin SMS)',
  'Convertor coordonate GPS',
  'Siguranță auto',
  'Ghid de utilizare',
  'Setări (PIN, import / export date)'
];

window.FORM_CONFIG = {
  app: 'PompierASIST',
  // Adresa „Aplicație web” din Google Apps Script (vezi README.md). Gol = mod de probă.
  endpoint: 'https://script.google.com/macros/s/AKfycbyw_Q14yPPdf_lDfiyEFbOkUdjAicOdx0yCaZjkxaotjufoEXd_gR5fHH1g2I2Unaah/exec',

  pageTitle: 'PompierASIST · Sesizări și evaluare',
  kicker: 'Formular de feedback',
  title: 'PompierASIST',
  subtitle: 'Asistentul digital în teren: substanțe periculoase, cauze de incendiu, coordonate și siguranță auto. Semnalați o problemă sau evaluați aplicația.',
  heroImage: 'banner.svg',
  heroAlt: '',
  privacy: 'Răspunsurile ajung într-un tabel folosit doar pentru îmbunătățirea aplicației. ' +
    'Nu se salvează adresa IP. Pe acest dispozitiv se reține doar data ultimei evaluări trimise.',
  footer: 'PompierASIST · Asistentul tău digital în teren',

  tabs: [
    {
      id: 'sesizare',
      label: 'Sesizare',
      hint: 'Problemă, informație greșită sau idee',
      icon: 'sesizare',
      sheetName: 'Sesizări',
      title: 'Trimiteți o sesizare',
      intro: 'Ați găsit o eroare, o informație greșită sau aveți o idee pentru aplicație? Spuneți-ne aici. Durează aproximativ 2 minute.',
      notices: ['Numele și datele de contact sunt opționale.'],
      submitLabel: 'Trimite sesizarea',
      successMessage: 'Sesizarea a fost trimisă. Dacă aveți o poză cu ecranul, o puteți trimite la proiecteisupopa@gmail.com.',
      sections: [
        {
          title: 'Despre sesizare',
          fields: [
            { name: 'subunitate', type: 'text', label: 'Subunitatea / Garda', required: true, placeholder: 'de exemplu: Garda de intervenție …' },
            { name: 'tip', type: 'choice', label: 'Ce doriți să transmiteți?', required: true, options: [TIP_PROBLEMA, TIP_INFO, TIP_PROPUNERE] },
            {
              name: 'modul', type: 'choice', label: 'În ce parte a aplicației?', required: true,
              options: MODULE.concat(['Toată aplicația / nu știu'])
            },
            {
              name: 'categorie_problema', type: 'choice', label: 'Ce fel de problemă este?', required: true,
              showIf: { field: 'tip', values: [TIP_PROBLEMA] },
              options: [
                'Aplicația nu pornește, se blochează sau se închide singură',
                'Căutarea nu găsește ce caut',
                'Mesajul SMS cu coordonate nu a fost preluat',
                'Coordonatele sau ruta duc în alt loc',
                'O fișă PDF nu se deschide sau nu se vede bine',
                'Textul sau butoanele nu se văd bine pe ecran',
                'Altceva'
              ]
            },
            {
              name: 'informatie', type: 'text', label: 'Despre ce informație este vorba?', required: true,
              showIf: { field: 'tip', values: [TIP_INFO] },
              help: 'De exemplu: numărul ONU sau numele substanței, numărul fișei, marca și modelul mașinii, cauza de incendiu.'
            },
            {
              name: 'categorie_propunere', type: 'choice', label: 'Ce tip de propunere este?', required: true,
              showIf: { field: 'tip', values: [TIP_PROPUNERE] },
              options: [
                'Adăugare de informații (substanțe, fișe, mărci auto etc.)',
                'O funcție nouă într-un modul existent',
                'Un modul nou',
                'Să fie mai ușor de folosit (text mai mare, butoane, culori)',
                'Altceva'
              ]
            },
            {
              name: 'descriere', type: 'textarea', label: 'Descrieți pe scurt', required: true,
              help: 'Ce ați apăsat, ce ați vrut să faceți și ce a apărut pe ecran. La o informație greșită: ce ar fi corect. La o propunere: ce ar trebui să facă aplicația și când v-ar ajuta.'
            },
            {
              name: 'impact', type: 'choice', label: 'Cât de mult vă încurcă?', required: true,
              showIf: { field: 'tip', values: [TIP_PROBLEMA, TIP_INFO] },
              options: ['Puțin', 'Mă încetinește', 'Nu pot folosi modulul', 'M-a încurcat la o intervenție']
            }
          ]
        },
        {
          title: 'Opțional',
          description: 'Ne ajută să înțelegem problema mai repede.',
          fields: [
            { name: 'dispozitiv', type: 'text', label: 'Ce telefon sau tabletă folosiți?', help: 'Marca și modelul, de exemplu „Samsung A52”.' },
            { name: 'versiune', type: 'text', label: 'Versiunea aplicației (dacă o știți)', help: 'Pe telefon: Setări → Aplicații → PompierASIST → jos apare „Versiune”. Dacă nu o găsiți, lăsați gol.' },
            { name: 'contact', type: 'text', label: 'Nume și telefon sau e-mail', help: 'Completați doar dacă vreți să vă contactăm. Lăsați gol pentru a rămâne anonim.' }
          ]
        }
      ]
    },
    {
      id: 'evaluare',
      label: 'Evaluare',
      hint: 'Cum vă ajută aplicația',
      icon: 'evaluare',
      sheetName: 'Evaluări',
      remember: true,
      title: 'Evaluați aplicația',
      intro: 'Spuneți-ne cum vă ajută aplicația în activitatea de zi cu zi. Durează aproximativ 3 minute.',
      notices: [
        'Evaluarea este anonimă: nu se cer numele sau e-mailul.',
        'La fiecare întrebare alegeți de la 1 la 5 stele (1 = foarte slab, 5 = foarte bine) sau „Nu am folosit”.'
      ],
      submitLabel: 'Trimite evaluarea',
      successMessage: 'Evaluarea a fost trimisă. Mulțumim că ne ajutați să îmbunătățim aplicația!',
      sections: [
        {
          title: 'Despre dumneavoastră',
          fields: [
            { name: 'subunitate', type: 'text', label: 'Subunitatea / Garda', required: true },
            {
              name: 'functie', type: 'choice', label: 'Ce funcție aveți?',
              options: ['Șef tură / ofițer de serviciu', 'Șef echipaj', 'Servant / conducător auto', 'Dispecer', 'Investigator incendii', 'Altă funcție']
            },
            {
              name: 'frecventa', type: 'choice', label: 'Cât de des folosiți aplicația?',
              options: ['Zilnic', 'Săptămânal', 'Lunar', 'Rar', 'Este prima dată']
            },
            {
              name: 'modul_frecvent', type: 'choice', label: 'Ce modul folosiți cel mai des?',
              options: MODULE.slice(0, 5)
            }
          ]
        },
        {
          title: 'Pornire',
          fields: [
            { name: 'instalare', type: 'rating', label: 'Aplicația a fost ușor de instalat și de pornit?' },
            { name: 'ghid', type: 'rating', label: 'Ghidul de utilizare din aplicație este clar?' }
          ]
        },
        {
          title: 'Caracteristicile Focarului Inițial',
          fields: [
            { name: 'focar_cautare', type: 'rating', label: 'Găsiți ușor cauza (căutare relaționată sau liberă)?' },
            { name: 'focar_util', type: 'rating', label: 'Informațiile vă ajută la stabilirea cauzei incendiului?' }
          ]
        },
        {
          title: 'GMU – substanțe periculoase',
          fields: [
            { name: 'gmu_cautare', type: 'rating', label: 'Găsiți repede substanța (după număr ONU, nume, fișă sau cod Kemler)?' },
            { name: 'gmu_fise', type: 'rating', label: 'Fișele de intervenție sunt clare și ușor de citit?' }
          ]
        },
        {
          title: 'Coordonate și rută',
          fields: [
            { name: 'sms_preluare', type: 'rating', label: 'Mesajul SMS cu coordonate este preluat corect?' },
            { name: 'sms_ruta', type: 'rating', label: 'Ruta vă duce la locul corect?' },
            { name: 'convertor', type: 'rating', label: 'Convertorul de coordonate GPS este ușor de folosit?' }
          ]
        },
        {
          title: 'Siguranță auto',
          fields: [
            { name: 'auto_cautare', type: 'rating', label: 'Găsiți repede fișa mașinii (marcă, model, variantă)?' },
            { name: 'auto_fise', type: 'rating', label: 'Fișa se vede clar pe ecran (mărire, citire)?' }
          ]
        },
        {
          title: 'În teren',
          fields: [
            { name: 'teren_offline', type: 'rating', label: 'Aplicația funcționează fără internet?', naLabel: 'Nu știu' },
            { name: 'teren_util', type: 'rating', label: 'V-a ajutat la o intervenție?' }
          ]
        },
        {
          title: 'Per ansamblu',
          fields: [
            { name: 'usurinta', type: 'rating', label: 'Aplicația este ușor de folosit în general?' },
            { name: 'recomandare', type: 'rating', label: 'Ați recomanda aplicația colegilor?' },
            { name: 'nota', type: 'rating', label: 'Ce notă generală dați aplicației?', required: true, naLabel: 'Nu pot aprecia' }
          ]
        },
        {
          title: 'Observațiile dumneavoastră',
          description: 'Toate sunt opționale. Scrieți liber.',
          fields: [
            { name: 'bine', type: 'textarea', label: 'Ce vă place cel mai mult?', rows: 3 },
            { name: 'rau', type: 'textarea', label: 'Ce nu merge sau ce vă încurcă?', rows: 3 },
            { name: 'adaugat', type: 'textarea', label: 'Ce ați adăuga în aplicație?', rows: 3 }
          ]
        }
      ]
    }
  ]
};
