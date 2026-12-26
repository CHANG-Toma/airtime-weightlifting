1. Avant la compétition (J-1 ou J-matin)
Étape	Logique à implémenter
Pesée	2 h avant la compétition. L'athlète doit être dans sa catégorie (tolérance ±0,1 kg). Sinon : 1 h pour redescendre, pesées illimitées.
Tirage au sort	Attribue un numéro de lot (lot number) à chaque athlète → sert de critère d'arbitrage final dans l'ordre de passage.
Classement par catégorie	8 catégories par sexe (ex. Hommes 2026 : 60, 65, 70, 75, 85, 95, 110, +110 kg). Chaque athlète = 1 catégorie.

Données à stocker par athlète : nom, fédération, catégorie, poids de corps, numéro de lot, numéro de départ.

2. Structure de la compétition
Pour chaque catégorie (de la plus légère à la plus lourde) :
  1. ARRACHÉ (3 essais max par athlète)
  2. PAUSE (10 min)
  3. ÉPAULÉ-JETÉ (3 essais max par athlète)
  4. Annonce des résultats de la catégorie

Les catégories s'enchaînent de la plus légère à la plus lourde (ordre IWF). ⁠

3. Déclaration des essais
L'athlète (ou son entraîneur) déclare un poids pour son prochain essai avant de passer. ⁠
Il peut modifier sa déclaration 2 fois tant que le chronomètre de 30 s n'est pas écoulé. ⁠
Après un essai réussi → le poids est automatiquement augmenté de 1 kg. ⁠
Après un essai manqué → le poids reste le même (on peut l'augmenter). ⁠
La barre ne peut jamais être abaissée (règle du "rising bar").
4. Algorithme d'ordre de passage (cœur du système)
C'est la partie la plus critique. À chaque instant, le système doit déterminer qui passe en premier parmi tous les athlètes ayant une tentative déclarée. ⁠ Les 4 critères, dans cet ordre de priorité :

1. Poids de la barre (le plus léger passe en premier)
2. Numéro d'essai (1er avant 2e avant 3e)
3. Ordre de progression (celui qui a levé le plus tôt passe en premier)
4. Numéro de lot (le plus petit passe en premier)

Pseudocode :

def next_lifter(athletes):
    """Retourne l'athlète qui doit passer en premier."""
    pending = [a for a in athletes if a.has_declared_next_attempt()]
    
    # 1. Poids le plus léger
    min_weight = min(a.next_weight for a in pending)
    candidates = [a for a in pending if a.next_weight == min_weight]
    
    if len(candidates) == 1:
        return candidates[0]
    
    # 2. Numéro d'essai le plus bas
    min_attempt = min(a.current_attempt_number for a in candidates)
    candidates = [a for a in candidates if a.current_attempt_number == min_attempt]
    
    if len(candidates) == 1:
        return candidates[0]
    
    # 3. Progression (celui qui a levé le plus tôt)
    min_progression = min(a.progression for a in candidates)
    candidates = [a for a in candidates if a.progression == min_progression]
    
    if len(candidates) == 1:
        return candidates[0]
    
    # 4. Numéro de lot
    return min(candidates, key=lambda a: a.lot_number)

Exception : si l'athlète au numéro de lot le plus élevé a levé plus tôt que l'autre (sa progression est plus grande), il passe en premier (critère 3 avant critère 4). ⁠

5. Déroulement d'un essai (timing)
┌─────────────────────────────────────────────────────────────────┐
│ 1. Appel de l'athlète (son nom est annoncé)                    │
│ 2. L'athlète dispose de 60 s pour se présenter à la barre      │
│    (90 s si c'est un essai consécutif après un manqué)         │
│ 3. Il place la barre, effectue la levée                        │
│ 4. 3 juges votent : rouge (faute) / blanc (valide)             │
│    - Majorité blanche → essai VALIDÉ                           │
│    - Majorité rouge  → essai MANQUÉ                            │
│ 5. L'entraîneur peut demander un défi (1x par essai)           │
│    → le jury principal tranche                                  │
│ 6. L'athlète déclare son prochain poids (ou termine)          │
│ 7. Retour à l'étape 4 (ordre de passage recalculé)            │
└─────────────────────────────────────────────────────────────────┘

Fautes principales (rouge) :

Arraché : barre non stabilisée au sommet, genoux fléchis en descente, barre non posée au sol.
Épaulé-jeté : barre non stabilisée sur les épaules, jambes non alignées au jet, jambes non alignées à la fin.
6. Ce que l'afficheur doit afficher (état par état)
État	Affichage
Idle / entre catégories	Nom de la catégorie, "En attente"
Appel de l'athlète	Nom, fédération, n° de lot, poids demandé, n° d'essai (1/2/3), mouvement (ARR / ÉJ)
Chrono en cours	Compteur à rebours (60 s ou 90 s)
Vote des juges	3 voyants : rouge/blanc par juge
Résultat	"VALIDÉ" (vert) ou "MANQUÉ" (rouge) + poids
Classement en direct	Top N du classement provisoire (total, arraché, éj)
Fin de mouvement	"PAUSE 10 MIN" → "ÉPAULÉ-JETÉ"
Fin de catégorie	Podium, médailles

7. Scoring et classement
Total = meilleur arraché validé + meilleur épaulé-jeté validé

Si un athlète rate ses 3 essais sur un mouvement → pas de total (non classé). ⁠
Égalité → l'athlète au poids de corps le plus léger (pesé avant la compétition) est classé premier.
8. Résumé des règles "rising bar" à implémenter
Règle	Contrainte
Barre monotone	Le poids affiché ne décroît jamais
Progression min.	Après un essai réussi, +1 kg minimum
30 s pour déclarer	L'athlète a 30 s après son essai pour déclarer le poids suivant (2 modifications max)
60 s / 90 s	Temps pour se présenter à la barre
10 min de pause	Entre arraché et épaulé-jeté

9. Architecture logicielle suggérée
┌──────────────────────────────────────────────────────┐
│                  BACKEND (API)                       │
│  ┌──────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │ Athlètes │  │  Moteur      │  │  Scoring      │  │
│  │ & lots   │  │  d'ordre     │  │  & classement │  │
│  └──────────┘  └──────────────┘  └───────────────┘  │
│  ┌──────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │ Essais   │  │  Chrono &    │  │  Juges &      │  │
│  │ & poids  │  │  états       │  │  votes        │  │
│  └──────────┘  └──────────────┘  └───────────────┘  │
└──────────────────────┬───────────────────────────────┘
                       │ WebSocket / SSE
        ┌──────────────┼──────────────┐
        ▼              ▼              ▼
  ┌──────────┐  ┌──────────┐  ┌──────────┐
  │Écran     │  │Écran     │  │Pupitre   │
  │plateforme│  │classement│  │juges     │
  │(LED)     │  │(TV)      │  │(boutons) │
  └──────────┘  └──────────┘  └──────────┘

Le moteur d'ordre est le cœur : il tourne en continu, recalcule l'ordre à chaque déclaration de poids, et pousse l'état "prochain athlète" vers les écrans.