import { useSyncExternalStore } from 'react'
import type { Accord, Perfume, Seasons } from './types'

/**
 * Seed catalogue.
 * Notes below are a baseline; src/data/notes.json (checked against brand and
 * retailer pages) overrides notes, accords, seasons and ratings per slug when present.
 */

const verifiedFiles = import.meta.glob<Record<string, Partial<Perfume>>>('./notes.json', {
  eager: true,
  import: 'default',
})
const verified: Record<string, Partial<Perfume>> = verifiedFiles['./notes.json'] ?? {}

const a = (...pairs: [string, number][]): Accord[] => pairs.map(([name, strength]) => ({ name, strength }))
const s = (spring: number, summer: number, autumn: number, winter: number, day: number, night: number): Seasons => ({
  spring, summer, autumn, winter, day, night,
})

type Seed = Omit<Perfume, 'photo' | 'verified'>

const seeds: Seed[] = [
  {
    id: 'dior-sauvage-edt', name: 'Sauvage', house: 'Dior', gender: 'men', concentration: 'Eau de Toilette', year: 2015,
    perfumers: ['François Demachy'], tint: '#2f4a7a',
    notes: { top: ['Calabrian bergamot', 'Pepper'], heart: ['Sichuan pepper', 'Lavender', 'Pink pepper', 'Vetiver', 'Patchouli', 'Geranium', 'Elemi'], base: ['Ambroxan', 'Cedar', 'Labdanum'] },
    accords: a(['fresh spicy', 100], ['citrus', 78], ['aromatic', 66], ['amber', 58], ['woody', 52], ['lavender', 40]),
    seasons: s(80, 85, 60, 40, 90, 55), longevity: 4, projection: 4,
  },
  {
    id: 'chanel-bleu-de-chanel-edp', name: 'Bleu de Chanel', house: 'Chanel', gender: 'men', concentration: 'Eau de Parfum', year: 2014,
    perfumers: ['Jacques Polge'], tint: '#1c2540',
    notes: { top: ['Grapefruit', 'Lemon', 'Mint', 'Pink pepper', 'Bergamot', 'Aldehydes', 'Coriander'], heart: ['Ginger', 'Nutmeg', 'Jasmine', 'Melon'], base: ['Incense', 'Amber', 'Cedar', 'Sandalwood', 'Patchouli', 'Labdanum'] },
    accords: a(['citrus', 100], ['woody', 86], ['amber', 70], ['aromatic', 62], ['fresh spicy', 55], ['smoky', 38]),
    seasons: s(85, 70, 80, 60, 90, 70), longevity: 4, projection: 3,
  },
  {
    id: 'creed-aventus-edp', name: 'Aventus', house: 'Creed', gender: 'men', concentration: 'Eau de Parfum', year: 2010,
    perfumers: ['Olivier Creed', 'Erwin Creed'], tint: '#3c3a36',
    notes: { top: ['Pineapple', 'Bergamot', 'Blackcurrant', 'Apple'], heart: ['Birch', 'Patchouli', 'Moroccan jasmine', 'Rose'], base: ['Musk', 'Oakmoss', 'Ambergris', 'Vanilla'] },
    accords: a(['fruity', 100], ['smoky', 70], ['woody', 66], ['sweet', 55], ['musky', 48], ['citrus', 40]),
    seasons: s(90, 80, 70, 45, 90, 60), longevity: 4, projection: 4,
  },
  {
    id: 'ysl-y-edp', name: 'Y', house: 'Yves Saint Laurent', gender: 'men', concentration: 'Eau de Parfum', year: 2018,
    perfumers: ['Dominique Ropion'], tint: '#1f2b47',
    notes: { top: ['Apple', 'Ginger', 'Bergamot'], heart: ['Sage', 'Juniper berries', 'Geranium'], base: ['Amberwood', 'Tonka bean', 'Cedar', 'Vetiver', 'Olibanum'] },
    accords: a(['aromatic', 100], ['fresh spicy', 74], ['woody', 70], ['fruity', 60], ['amber', 52], ['sweet', 40]),
    seasons: s(85, 60, 85, 65, 85, 75), longevity: 4, projection: 4,
  },
  {
    id: 'armani-acqua-di-gio-profondo-edp', name: 'Acqua di Giò Profondo', house: 'Giorgio Armani', gender: 'men', concentration: 'Eau de Parfum', year: 2020,
    perfumers: ['Alberto Morillas'], tint: '#1e4a86',
    notes: { top: ['Sea notes', 'Aquozone', 'Bergamot', 'Green mandarin'], heart: ['Rosemary', 'Lavender', 'Cypress', 'Mastic'], base: ['Mineral notes', 'Musk', 'Patchouli', 'Amber'] },
    accords: a(['marine', 100], ['aromatic', 80], ['citrus', 66], ['fresh spicy', 50], ['mineral', 44], ['woody', 38]),
    seasons: s(80, 100, 45, 15, 95, 40), longevity: 4, projection: 3,
  },
  {
    id: 'versace-eros-edt', name: 'Eros', house: 'Versace', gender: 'men', concentration: 'Eau de Toilette', year: 2012,
    perfumers: ['Aurélien Guichard'], tint: '#1f8a95',
    notes: { top: ['Mint', 'Green apple', 'Lemon'], heart: ['Tonka bean', 'Ambroxan', 'Geranium'], base: ['Madagascar vanilla', 'Virginian cedar', 'Atlas cedar', 'Vetiver', 'Oakmoss'] },
    accords: a(['sweet', 100], ['vanilla', 82], ['fresh', 66], ['aromatic', 58], ['green', 46], ['amber', 40]),
    seasons: s(70, 45, 75, 80, 55, 95), longevity: 4, projection: 5,
  },
  {
    id: 'rabanne-1-million-edt', name: '1 Million', house: 'Rabanne', gender: 'men', concentration: 'Eau de Toilette', year: 2008,
    perfumers: ['Christophe Raynaud', 'Olivier Pescheux', 'Michel Girard'], tint: '#c9a046',
    notes: { top: ['Grapefruit', 'Mint', 'Blood mandarin'], heart: ['Rose', 'Cinnamon', 'Spicy notes'], base: ['Leather', 'Woody notes', 'Amber', 'Indian patchouli'] },
    accords: a(['warm spicy', 100], ['sweet', 84], ['leather', 66], ['amber', 60], ['citrus', 44], ['woody', 40]),
    seasons: s(45, 20, 85, 95, 50, 95), longevity: 4, projection: 4,
  },
  {
    id: 'jpg-le-male-elixir', name: 'Le Male Elixir', house: 'Jean Paul Gaultier', gender: 'men', concentration: 'Parfum', year: 2023,
    perfumers: ['Quentin Bisch', 'Natalie Gracia-Cetto'], tint: '#b07a2a',
    notes: { top: ['Lavender', 'Mint'], heart: ['Vanilla', 'Benzoin'], base: ['Honey', 'Tonka bean', 'Tobacco'] },
    accords: a(['sweet', 100], ['honey', 80], ['vanilla', 76], ['lavender', 60], ['tobacco', 52], ['balsamic', 44]),
    seasons: s(30, 10, 85, 100, 40, 100), longevity: 5, projection: 5,
  },
  {
    id: 'dior-homme-intense-edp', name: 'Dior Homme Intense', house: 'Dior', gender: 'men', concentration: 'Eau de Parfum', year: 2011,
    perfumers: ['François Demachy'], tint: '#8a5a24',
    notes: { top: ['Lavender'], heart: ['Iris', 'Ambrette', 'Pear'], base: ['Virginia cedar', 'Vetiver'] },
    accords: a(['iris', 100], ['powdery', 86], ['woody', 62], ['lavender', 50], ['musky', 44], ['sweet', 36]),
    seasons: s(55, 15, 95, 90, 60, 90), longevity: 4, projection: 3,
  },
  {
    id: 'hermes-terre-dhermes-edt', name: "Terre d'Hermès", house: 'Hermès', gender: 'men', concentration: 'Eau de Toilette', year: 2006,
    perfumers: ['Jean-Claude Ellena'], tint: '#c4642b',
    notes: { top: ['Orange', 'Grapefruit'], heart: ['Pepper', 'Pelargonium', 'Flint'], base: ['Vetiver', 'Cedar', 'Patchouli', 'Benzoin'] },
    accords: a(['citrus', 100], ['woody', 88], ['earthy', 64], ['mineral', 56], ['vetiver', 52], ['fresh spicy', 40]),
    seasons: s(85, 75, 80, 45, 95, 50), longevity: 4, projection: 3,
  },
  {
    id: 'prada-luna-rossa-carbon-edt', name: 'Luna Rossa Carbon', house: 'Prada', gender: 'men', concentration: 'Eau de Toilette', year: 2017,
    perfumers: ['Daniela Andrier'], tint: '#55585e',
    notes: { top: ['Bergamot', 'Pepper'], heart: ['Lavender', 'Metallic notes'], base: ['Ambroxan', 'Patchouli'] },
    accords: a(['lavender', 100], ['aromatic', 80], ['fresh spicy', 66], ['citrus', 56], ['amber', 46], ['metallic', 40]),
    seasons: s(85, 80, 60, 40, 95, 45), longevity: 3, projection: 3,
  },
  {
    id: 'valentino-born-in-roma-uomo-edt', name: 'Born in Roma Uomo', house: 'Valentino', gender: 'men', concentration: 'Eau de Toilette', year: 2019,
    perfumers: ['Guillaume Flavigny'], tint: '#d14f8b',
    notes: { top: ['Violet leaf', 'Salt', 'Mineral notes'], heart: ['Sage', 'Ginger'], base: ['Vetiver', 'Smoked woods', 'Vanilla'] },
    accords: a(['woody', 100], ['aromatic', 74], ['mineral', 62], ['green', 52], ['vanilla', 44], ['smoky', 40]),
    seasons: s(80, 55, 80, 55, 75, 80), longevity: 3, projection: 3,
  },
  {
    id: 'viktor-rolf-spicebomb-extreme-edp', name: 'Spicebomb Extreme', house: 'Viktor&Rolf', gender: 'men', concentration: 'Eau de Parfum', year: 2015,
    perfumers: ['Olivier Polge'], tint: '#9a6a32',
    notes: { top: ['Black pepper', 'Caraway'], heart: ['Cinnamon', 'Saffron', 'Lavender'], base: ['Tobacco', 'Bourbon vanilla'] },
    accords: a(['warm spicy', 100], ['tobacco', 82], ['vanilla', 76], ['sweet', 60], ['aromatic', 42], ['balsamic', 38]),
    seasons: s(20, 5, 90, 100, 35, 100), longevity: 5, projection: 4,
  },
  {
    id: 'armani-stronger-with-you-intensely-edp', name: 'Stronger With You Intensely', house: 'Emporio Armani', gender: 'men', concentration: 'Eau de Parfum', year: 2019,
    perfumers: ['Cécile Matton', 'Serge Majoullier'], tint: '#b2551c',
    notes: { top: ['Pink pepper', 'Juniper', 'Mandarin'], heart: ['Toffee', 'Cinnamon', 'Lavender', 'Sage'], base: ['Vanilla', 'Tonka bean', 'Amber', 'Suede'] },
    accords: a(['sweet', 100], ['vanilla', 84], ['amber', 70], ['warm spicy', 62], ['caramel', 56], ['lavender', 40]),
    seasons: s(30, 10, 95, 100, 45, 100), longevity: 5, projection: 4,
  },
  {
    id: 'tom-ford-oud-wood-edp', name: 'Oud Wood', house: 'Tom Ford', gender: 'unisex', concentration: 'Eau de Parfum', year: 2007,
    perfumers: ['Richard Herpin'], tint: '#4a3b2c',
    notes: { top: ['Rosewood', 'Cardamom', 'Chinese pepper'], heart: ['Oud', 'Sandalwood', 'Vetiver'], base: ['Tonka bean', 'Vanilla', 'Amber'] },
    accords: a(['oud', 100], ['woody', 92], ['warm spicy', 60], ['balsamic', 48], ['smoky', 44], ['amber', 40]),
    seasons: s(55, 25, 90, 85, 65, 80), longevity: 4, projection: 3,
  },
  {
    id: 'mfk-baccarat-rouge-540-edp', name: 'Baccarat Rouge 540', house: 'Maison Francis Kurkdjian', gender: 'unisex', concentration: 'Eau de Parfum', year: 2015,
    perfumers: ['Francis Kurkdjian'], tint: '#b3342f',
    notes: { top: ['Saffron', 'Jasmine'], heart: ['Amberwood', 'Ambergris'], base: ['Fir resin', 'Cedar'] },
    accords: a(['amber', 100], ['woody', 80], ['warm spicy', 62], ['sweet', 56], ['floral', 42], ['mineral', 36]),
    seasons: s(75, 55, 85, 80, 80, 85), longevity: 5, projection: 5,
  },
  {
    id: 'le-labo-santal-33-edp', name: 'Santal 33', house: 'Le Labo', gender: 'unisex', concentration: 'Eau de Parfum', year: 2011,
    perfumers: ['Frank Voelkl'], tint: '#d6d1a8',
    notes: { top: ['Violet accord', 'Cardamom'], heart: ['Iris', 'Papyrus', 'Ambrox'], base: ['Cedarwood', 'Leather', 'Australian sandalwood'] },
    accords: a(['woody', 100], ['leather', 70], ['warm spicy', 62], ['powdery', 55], ['musky', 48], ['earthy', 40]),
    seasons: s(70, 50, 92, 78, 88, 75), longevity: 4, projection: 4,
  },
  {
    id: 'margiela-replica-by-the-fireplace-edt', name: 'Replica By the Fireplace', house: 'Maison Margiela', gender: 'unisex', concentration: 'Eau de Toilette', year: 2015,
    perfumers: ['Marie Salamagne'], tint: '#c27a1e',
    notes: { top: ['Clove oil', 'Pink pepper', 'Orange flower'], heart: ['Chestnut accord', 'Guaiac wood'], base: ['Vanilla accord', 'Cashmeran'] },
    accords: a(['smoky', 100], ['woody', 88], ['vanilla', 72], ['warm spicy', 65], ['sweet', 58], ['balsamic', 45]),
    seasons: s(30, 10, 92, 100, 60, 90), longevity: 3, projection: 3,
  },
  {
    id: 'byredo-gypsy-water-edp', name: 'Gypsy Water', house: 'Byredo', gender: 'unisex', concentration: 'Eau de Parfum', year: 2008,
    perfumers: ['Jérôme Epinette'], tint: '#e2e8d2',
    notes: { top: ['Bergamot', 'Juniper berries', 'Lemon', 'Pepper'], heart: ['Incense', 'Orris', 'Pine needles'], base: ['Amber', 'Sandalwood', 'Vanilla'] },
    accords: a(['woody', 100], ['fresh spicy', 78], ['citrus', 70], ['aromatic', 64], ['powdery', 50], ['vanilla', 45]),
    seasons: s(92, 75, 80, 55, 95, 60), longevity: 3, projection: 3,
  },
  {
    id: 'jo-malone-wood-sage-sea-salt-cologne', name: 'Wood Sage & Sea Salt', house: 'Jo Malone London', gender: 'unisex', concentration: 'Cologne', year: 2014,
    perfumers: ['Christine Nagel'], tint: '#ece7d8',
    notes: { top: ['Ambrette seeds'], heart: ['Sea salt'], base: ['Sage'] },
    accords: a(['salty', 100], ['aromatic', 85], ['mineral', 72], ['woody', 60], ['musky', 50], ['aquatic', 42]),
    seasons: s(92, 100, 45, 20, 100, 40), longevity: 2, projection: 2,
  },
  {
    id: 'tom-ford-lost-cherry-edp', name: 'Lost Cherry', house: 'Tom Ford', gender: 'unisex', concentration: 'Eau de Parfum', year: 2018,
    perfumers: ['Louise Turner'], tint: '#7a0d12',
    notes: { top: ['Sour cherry', 'Almond', 'Cherry liqueur'], heart: ['Rose', 'Jasmine', 'Plum'], base: ['Tonka bean', 'Peru balsam', 'Sandalwood', 'Vetiver', 'Cedar', 'Benzoin', 'Cinnamon'] },
    accords: a(['fruity', 100], ['sweet', 90], ['balsamic', 62], ['woody', 55], ['rose', 48], ['warm spicy', 45]),
    seasons: s(45, 25, 92, 95, 60, 95), longevity: 4, projection: 4,
  },
  {
    id: 'tom-ford-tobacco-vanille-edp', name: 'Tobacco Vanille', house: 'Tom Ford', gender: 'unisex', concentration: 'Eau de Parfum', year: 2007,
    perfumers: ['Olivier Gillotin'], tint: '#3a2414',
    notes: { top: ['Tobacco', 'Ginger', 'Spices'], heart: ['Tonka bean', 'Tobacco flower', 'Cocoa', 'Vanilla'], base: ['Sweet wood sap', 'Dried fruit accord'] },
    accords: a(['tobacco', 100], ['vanilla', 92], ['warm spicy', 76], ['sweet', 70], ['gourmand', 58], ['woody', 45]),
    seasons: s(25, 10, 90, 100, 55, 98), longevity: 5, projection: 5,
  },
  {
    id: 'tom-ford-neroli-portofino-edp', name: 'Neroli Portofino', house: 'Tom Ford', gender: 'unisex', concentration: 'Eau de Parfum', year: 2007,
    perfumers: ['Rodrigo Flores-Roux'], tint: '#1a8c8c',
    notes: { top: ['Italian bergamot', 'Winter yellow mandarin', 'Sicilian lemon'], heart: ['Tunisian neroli', 'Orange flower', 'Lavender'], base: ['Amber', 'Rosemary'] },
    accords: a(['citrus', 100], ['white floral', 72], ['aromatic', 60], ['fresh', 55], ['amber', 35], ['fresh spicy', 25]),
    seasons: s(85, 100, 35, 15, 100, 35), longevity: 3, projection: 3,
  },
  {
    id: 'kilian-love-dont-be-shy-edp', name: 'Love, Don\'t Be Shy', house: 'Kilian Paris', gender: 'unisex', concentration: 'Eau de Parfum', year: 2007,
    perfumers: ['Calice Becker'], tint: '#f2a07b',
    notes: { top: ['Neroli'], heart: ['Orange blossom', 'Rose', 'Honeysuckle'], base: ['Marshmallow', 'Cistus labdanum'] },
    accords: a(['sweet', 100], ['white floral', 80], ['vanilla', 65], ['gourmand', 60], ['citrus', 40], ['balsamic', 30]),
    seasons: s(80, 45, 85, 75, 70, 90), longevity: 4, projection: 4,
  },
  {
    id: 'byredo-mojave-ghost-edp', name: 'Mojave Ghost', house: 'Byredo', gender: 'unisex', concentration: 'Eau de Parfum', year: 2014,
    perfumers: ['Jérôme Epinette'], tint: '#e6ead8',
    notes: { top: ['Ambrette', 'Naseberry'], heart: ['Magnolia', 'Sandalwood', 'Violet'], base: ['Cedarwood', 'Musk', 'Vetiver'] },
    accords: a(['woody', 100], ['musky', 82], ['powdery', 65], ['floral', 55], ['fruity', 40], ['amber', 30]),
    seasons: s(90, 75, 70, 40, 95, 50), longevity: 3, projection: 2,
  },
  {
    id: 'margiela-replica-lazy-sunday-morning-edt', name: 'Replica Lazy Sunday Morning', house: 'Maison Margiela', gender: 'unisex', concentration: 'Eau de Toilette', year: 2013,
    perfumers: ['Louise Turner'], tint: '#dfe6f0',
    notes: { top: ['Pear', 'Lily of the valley', 'Aldehydes', 'Ambrette seeds'], heart: ['Iris', 'Rose', 'Orange flower'], base: ['White musk', 'Patchouli', 'White woods'] },
    accords: a(['musky', 100], ['white floral', 75], ['powdery', 65], ['aldehydic', 55], ['fresh', 50], ['fruity', 35]),
    seasons: s(100, 85, 50, 30, 100, 30), longevity: 3, projection: 2,
  },
  {
    id: 'diptyque-philosykos-edt', name: 'Philosykos', house: 'Diptyque', gender: 'unisex', concentration: 'Eau de Toilette', year: 1996,
    perfumers: ['Olivia Giacobetti'], tint: '#dfe6c4',
    notes: { top: ['Black pepper'], heart: ['Fig leaf', 'Fig tree sap'], base: ['Fig tree wood', 'White woods'] },
    accords: a(['green', 100], ['woody', 80], ['lactonic', 60], ['fruity', 50], ['coconut', 40], ['fresh spicy', 25]),
    seasons: s(85, 100, 55, 20, 100, 35), longevity: 2, projection: 2,
  },
  {
    id: 'escentric-molecule-01', name: 'Molecule 01', house: 'Escentric Molecules', gender: 'unisex', concentration: 'Eau de Toilette',
    perfumers: ['Geza Schoen'], tint: '#f2f2f2',
    notes: { top: [], heart: ['Iso E Super'], base: [] },
    accords: a(['woody', 100], ['musky', 55], ['amber', 40], ['mineral', 30]),
    seasons: s(85, 80, 85, 70, 95, 65), longevity: 3, projection: 1,
  },
  {
    id: 'chanel-coco-mademoiselle-edp', name: 'Coco Mademoiselle', house: 'Chanel', gender: 'women', concentration: 'Eau de Parfum', year: 2001,
    perfumers: ['Jacques Polge'], tint: '#eba98c',
    notes: { top: ['Orange'], heart: ['Jasmine', 'May rose'], base: ['Patchouli', 'Vetiver'] },
    accords: a(['patchouli', 100], ['citrus', 84], ['rose', 74], ['woody', 64], ['white floral', 56], ['earthy', 42]),
    seasons: s(85, 55, 90, 70, 90, 75), longevity: 4, projection: 4,
  },
  {
    id: 'chanel-no5-edp', name: 'N°5', house: 'Chanel', gender: 'women', concentration: 'Eau de Parfum', year: 1986,
    perfumers: ['Jacques Polge', 'Ernest Beaux'], tint: '#d99a2b',
    notes: { top: ['Aldehydes', 'Citrus notes'], heart: ['May rose', 'Grasse jasmine'], base: ['Bourbon vanilla'] },
    accords: a(['aldehydic', 100], ['floral', 88], ['powdery', 80], ['rose', 70], ['white floral', 62], ['vanilla', 48]),
    seasons: s(75, 45, 85, 90, 70, 85), longevity: 4, projection: 4,
  },
  {
    id: 'dior-jadore-edp', name: 'J\'adore', house: 'Dior', gender: 'women', concentration: 'Eau de Parfum', year: 1999,
    perfumers: ['Calice Becker'], tint: '#e9c86a',
    notes: { top: [], heart: ['Ylang-ylang', 'Damascus rose', 'Jasmine'], base: [] },
    accords: a(['white floral', 100], ['floral', 90], ['fruity', 60], ['rose', 55], ['sweet', 45], ['musky', 35]),
    seasons: s(95, 85, 65, 55, 95, 60), longevity: 4, projection: 3,
  },
  {
    id: 'dior-miss-dior-edp', name: 'Miss Dior', house: 'Dior', gender: 'women', concentration: 'Eau de Parfum', year: 2026,
    perfumers: ['Francis Kurkdjian'], tint: '#f2a7b1',
    notes: { top: [], heart: ['Centifolia rose'], base: ['Vanilla', 'Tonka bean', 'Sandalwood accord'] },
    accords: a(['rose', 100], ['vanilla', 85], ['sweet', 70], ['woody', 60], ['powdery', 50], ['patchouli', 40]),
    seasons: s(95, 60, 80, 70, 90, 70), longevity: 4, projection: 3,
  },
  {
    id: 'ysl-libre-edp', name: 'Libre', house: 'Yves Saint Laurent', gender: 'women', concentration: 'Eau de Parfum', year: 2019,
    perfumers: ['Anne Flipo', 'Carlos Benaïm'], tint: '#e8d9a8',
    notes: { top: ['Lavender essence'], heart: ['Orange blossom'], base: ['Musk accord', 'Vanilla'] },
    accords: a(['aromatic', 100], ['white floral', 90], ['vanilla', 78], ['citrus', 58], ['musky', 55], ['amber', 45]),
    seasons: s(85, 60, 90, 80, 85, 85), longevity: 4, projection: 4,
  },
  {
    id: 'ysl-black-opium-edp', name: 'Black Opium', house: 'Yves Saint Laurent', gender: 'women', concentration: 'Eau de Parfum', year: 2014,
    perfumers: ['Nathalie Lorson', 'Marie Salamagne', 'Olivier Cresp', 'Honorine Blanc'], tint: '#1c1a1f',
    notes: { top: ['Coffee'], heart: ['White flowers'], base: ['Vanilla'] },
    accords: a(['coffee', 100], ['vanilla', 92], ['sweet', 85], ['gourmand', 75], ['white floral', 60], ['warm spicy', 45]),
    seasons: s(50, 25, 92, 100, 55, 100), longevity: 5, projection: 4,
  },
  {
    id: 'lancome-la-vie-est-belle-edp', name: 'La Vie Est Belle', house: 'Lancôme', gender: 'women', concentration: 'Eau de Parfum', year: 2012,
    perfumers: ['Olivier Polge', 'Dominique Ropion', 'Anne Flipo'], tint: '#f4c6c9',
    notes: { top: ['Pear', 'Blackcurrant'], heart: ['Iris pallida concrete', 'Orange blossom', 'Jasmine sambac'], base: ['Patchouli', 'Tonka bean', 'Vanilla', 'Praline'] },
    accords: a(['sweet', 100], ['gourmand', 88], ['vanilla', 80], ['fruity', 66], ['powdery', 58], ['patchouli', 50]),
    seasons: s(62, 35, 92, 88, 75, 85), longevity: 5, projection: 4,
  },
  {
    id: 'ch-good-girl-edp', name: 'Good Girl', house: 'Carolina Herrera', gender: 'women', concentration: 'Eau de Parfum', year: 2016,
    perfumers: ['Louise Turner', 'Quentin Bisch'], tint: '#1c2257',
    notes: { top: ['Almond'], heart: ['Tuberose', 'Jasmine sambac'], base: ['Tonka bean', 'Cocoa'] },
    accords: a(['sweet', 100], ['white floral', 85], ['gourmand', 78], ['vanilla', 65], ['warm spicy', 50], ['coffee', 40]),
    seasons: s(50, 25, 90, 88, 55, 95), longevity: 4, projection: 4,
  },
  {
    id: 'gucci-bloom-edp', name: 'Bloom', house: 'Gucci', gender: 'women', concentration: 'Eau de Parfum', year: 2017,
    perfumers: ['Alberto Morillas'], tint: '#f1cfc2',
    notes: { top: ['Rangoon creeper'], heart: ['Jasmine bud'], base: ['Natural tuberose'] },
    accords: a(['white floral', 100], ['floral', 82], ['green', 45], ['powdery', 40], ['sweet', 35], ['musky', 30]),
    seasons: s(95, 78, 55, 35, 92, 55), longevity: 4, projection: 3,
  },
  {
    id: 'viktor-rolf-flowerbomb-edp', name: 'Flowerbomb', house: 'Viktor&Rolf', gender: 'women', concentration: 'Eau de Parfum', year: 2005,
    perfumers: ['Olivier Polge', 'Carlos Benaïm', 'Domitille Bertier'], tint: '#f2c1cc',
    notes: { top: ['Tea', 'Bergamot', 'Freesia'], heart: ['Jasmine sambac', 'Cattleya orchid', 'Centifolia rose'], base: ['Amber', 'Patchouli'] },
    accords: a(['sweet', 100], ['floral', 90], ['patchouli', 70], ['amber', 62], ['powdery', 55], ['vanilla', 50]),
    seasons: s(70, 35, 90, 88, 70, 90), longevity: 5, projection: 4,
  },
  {
    id: 'marc-jacobs-daisy-edt', name: 'Daisy', house: 'Marc Jacobs', gender: 'women', concentration: 'Eau de Toilette', year: 2007,
    perfumers: ['Alberto Morillas'], tint: '#f0dc9a',
    notes: { top: ['Blood grapefruit', 'Wild strawberry', 'Violet leaf'], heart: ['Gardenia', 'Jasmine', 'Violet'], base: ['Musk', 'Vanilla', 'White wood'] },
    accords: a(['floral', 100], ['fruity', 80], ['white floral', 65], ['green', 52], ['musky', 48], ['citrus', 42]),
    seasons: s(98, 88, 45, 25, 98, 35), longevity: 3, projection: 2,
  },
  {
    id: 'prada-paradoxe-edp', name: 'Paradoxe', house: 'Prada', gender: 'women', concentration: 'Eau de Parfum', year: 2022,
    perfumers: ['Nadège Le Garlantezec', 'Shyamala Maisondieu', 'Antoine Maisondieu'], tint: '#f2a08f',
    notes: { top: ['Neroli'], heart: ['Amber'], base: ['Musk'] },
    accords: a(['amber', 100], ['musky', 88], ['white floral', 75], ['sweet', 65], ['citrus', 45], ['vanilla', 42]),
    seasons: s(85, 60, 85, 65, 85, 75), longevity: 4, projection: 3,
  },
  {
    id: 'armani-my-way-edp', name: 'My Way', house: 'Giorgio Armani', gender: 'women', concentration: 'Eau de Parfum', year: 2020,
    perfumers: ['Carlos Benaïm', 'Bruno Jovanovic'], tint: '#F4C3C6',
    notes: { top: ['Bergamot', 'Orange blossom'], heart: ['Tuberose', 'Jasmine'], base: ['Vanilla', 'Cedarwood', 'White musk'] },
    accords: a(['white floral', 100], ['floral', 85], ['citrus', 62], ['vanilla', 58], ['musky', 50], ['woody', 42]),
    seasons: s(90, 70, 55, 35, 90, 50), longevity: 3, projection: 3,
  },
  {
    id: 'valentino-donna-born-in-roma-edp', name: 'Donna Born in Roma', house: 'Valentino', gender: 'women', concentration: 'Eau de Parfum', year: 2019,
    tint: '#F2A7AC',
    notes: { top: ['Blackcurrant', 'Bergamot', 'Pink pepper'], heart: ['Jasmine sambac', 'Jasmine grandiflorum', 'Jasmine tea'], base: ['Bourbon vanilla', 'Cashmeran', 'Guaiac wood'] },
    accords: a(['vanilla', 100], ['white floral', 88], ['sweet', 80], ['woody', 62], ['amber', 55], ['fruity', 45]),
    seasons: s(60, 35, 90, 85, 60, 90), longevity: 4, projection: 4,
  },
]

export const catalog: Perfume[] = seeds.map((p) => {
  const v = verified[p.id]
  return {
    ...p,
    ...(v ?? {}),
    // never let the verified file overwrite presentation fields
    id: p.id, name: p.name, house: p.house, gender: p.gender, tint: p.tint,
    photo: `/bottles/${p.id}.webp`,
    verified: Boolean(v),
  }
})

export const byId = new Map(catalog.map((p) => [p.id, p]))

/** every note across the catalogue → perfume ids that contain it */
export const noteIndex = new Map<string, string[]>()
const index = (p: Perfume) => {
  for (const n of new Set([...p.notes.top, ...p.notes.heart, ...p.notes.base].map((n) => n.toLowerCase())))
    noteIndex.set(n, [...(noteIndex.get(n) ?? []), p.id])
}
const unindex = (id: string) => {
  for (const [n, ids] of noteIndex) {
    const rest = ids.filter((x) => x !== id)
    if (rest.length) noteIndex.set(n, rest)
    else noteIndex.delete(n)
  }
}
catalog.forEach(index)

/* Perfumes added from Fragella live in IndexedDB and join the catalogue here, so every
   view that reads `catalog` / `byId` sees them. `useCatalogVersion` re-renders on a change. */

let version = 0
const listeners = new Set<() => void>()
const changed = () => {
  version++
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
export const useCatalogVersion = () => useSyncExternalStore(subscribe, () => version)

export const seedCount = catalog.length

export function addToCatalog(ps: Perfume[]) {
  for (const p of ps) {
    if (byId.has(p.id)) {
      unindex(p.id)
      catalog.splice(catalog.findIndex((q) => q.id === p.id), 1, p)
    } else catalog.push(p)
    byId.set(p.id, p)
    index(p)
  }
  if (ps.length) changed()
}

/** drops every added perfume; the seed catalogue stays */
export function clearAdded() {
  const added = catalog.filter((p) => p.source)
  if (!added.length) return
  for (const p of added) {
    unindex(p.id)
    byId.delete(p.id)
  }
  catalog.splice(0, catalog.length, ...catalog.filter((p) => !p.source))
  changed()
}
