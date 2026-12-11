# 📊 MonBureauNumérique Average

Un petit script qui ajoute une ligne **Moyenne** dans la page **Évaluations** de [MonBureauNumérique](https://monbureaunumerique.fr) (MBN), avec un **graphique d'évolution** de ta moyenne générale.

👉 **Page d'installation du script :** [Greasy Fork – MonBureauNumérique Average](https://greasyfork.org/fr/scripts/608677-monbureaunum%C3%A9rique-average)
<img width="722" height="1076" alt="image" src="https://github.com/user-attachments/assets/9822960b-5324-4cf3-b2da-10c3fd3bade1" />

---

## ✨ Ce que fait le script

- Calcule et affiche ta **moyenne générale** directement dans la page *Évaluations* de MBN.
- Affiche un **graphique de l'évolution de ta moyenne** dans le temps.
- Passe la souris sur le graphique pour voir les **détails** (infobulle).
- Affiche une **estimation de ta moyenne du BAC** (voie générale ou technologique) avec les **coefficients officiels** du bac 2027 : contrôle continu (40 %), épreuves (60 %) et options, avec la mention correspondante.

### 🎓 Estimation de la moyenne du BAC

L'encadré *Estimation de la moyenne du BAC* apparaît sous le graphique.

- Il reprend tes moyennes MBN par matière et devine tes spécialités, langues et options. Si une matière est mal reconnue, corrige-la dans **Réglages** (classe, voie, spécialités, option, section européenne).
- Les notes que MBN ne connaît pas (années précédentes, bac de français, épreuve anticipée de maths, spécialité abandonnée…) sont **estimées** à partir de tes moyennes actuelles. Tu peux saisir les vraies notes dans **Détail et saisie des notes** pour affiner.
- Coefficients utilisés : histoire-géo, LVA, LVB et enseignement scientifique (maths en voie techno) 3 + 3 ; EPS 6 ; EMC 1 + 1 ; spécialité abandonnée 8 ; français écrit 5 et oral 5 ; épreuve anticipée de maths 2 ; philosophie 8 (4 en techno) ; grand oral 8 (12 en techno) ; 2 spécialités 16 chacune ; options en plus : 2 par année suivie (section européenne : 2).
- **Au collège ?** Coche la case « Je suis au collège » en haut à droite de l'encadré (ou choisis *Collège* dans les réglages). L'estimation est masquée ; décoche la case pour la réafficher.
- Tes réglages et notes saisies restent dans ton navigateur.

> Le script ne change rien à tes notes : il se contente d'afficher des informations en plus sur la page.

---

## 🚀 Installation 

Un « script utilisateur » est un petit programme qui s'ajoute aux pages web que tu visites. Pour le faire fonctionner, il faut d'abord installer un **gestionnaire de scripts** dans ton navigateur. On utilise ici **Tampermonkey**, gratuit et très répandu.


### Étape 1 : installer Tampermonkey

Choisis ton navigateur :

| Navigateur | Lien |
|---|---|
| Google Chrome | [Tampermonkey pour Chrome](https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo) |
| Microsoft Edge | [Tampermonkey pour Edge](https://microsoftedge.microsoft.com/addons/detail/tampermonkey/iikmkjmpaadaobahmlepeloendndfphd) |
| Firefox | [Tampermonkey pour Firefox](https://addons.mozilla.org/firefox/addon/tampermonkey/) |
| Opera | [Tampermonkey pour Opera](https://addons.opera.com/extensions/details/tampermonkey-beta/) |
| Safari | [Tampermonkey pour Safari](https://www.tampermonkey.net/?browser=safari) |

1. Clique sur le lien correspondant à ton navigateur.
2. Clique sur le bouton **« Ajouter à Chrome »** (ou *Ajouter à Firefox*, *Obtenir*, etc.).
3. Confirme en cliquant sur **« Ajouter l'extension »**.
4. Une petite icône noire (un carré avec deux points) apparaît en haut à droite du navigateur : c'est Tampermonkey. Si tu ne la vois pas, clique sur l'icône en forme de **puzzle** 🧩 puis sur l'épingle à côté de Tampermonkey.

### Étape 2 : installer le script

1. Ouvre la [page du script sur Greasy Fork](https://greasyfork.org/fr/scripts/608677-monbureaunum%C3%A9rique-average).
2. Clique sur le gros bouton vert **« Installer ce script »**.
3. Un nouvel onglet Tampermonkey s'ouvre avec le code du script. Clique sur **« Installer »** en haut à gauche.
4. C'est fini ! Tu peux fermer l'onglet.

### Étape 3 : voir le résultat

1. Connecte-toi à [MonBureauNumérique](https://monbureaunumerique.fr).
2. Va dans **Évaluations**.
3. Ta ligne **Moyenne** et le graphique d'évolution apparaissent. Si ce n'est pas le cas, actualise la page (touche **F5**).

---

## 🔒 Confidentialité

Le script ne fait que **lire la page Évaluations** que tu as déjà sous les yeux pour calculer la moyenne et dessiner le graphique. Il **n'envoie aucune donnée ailleurs** : tes notes restent dans ton navigateur. Son code est public, tu peux le vérifier sur [Greasy Fork](https://greasyfork.org/fr/scripts/608677-monbureaunum%C3%A9rique-average/code).

---

## 🛠️ Un problème ?

**Rien ne s'affiche sur la page Évaluations.**
- Actualise la page (**F5**, ou **Ctrl + F5** pour forcer).
- Clique sur l'icône Tampermonkey : le script *MonBureauNumérique Average* doit être présent et **activé** (interrupteur vert).

**Sur Chrome / Edge, Tampermonkey semble installé mais le script ne fait rien.**
Les versions récentes de Chrome et Edge demandent une autorisation supplémentaire :
1. Fais un clic droit sur l'icône Tampermonkey, puis **« Gérer l'extension »**.
2. Active l'option **« Autoriser les scripts utilisateur »** (ou, selon la version, le **« Mode développeur »** en haut à droite de la page des extensions).
3. Actualise MBN.

**Le bouton « Installer ce script » ne fait rien.**
Tampermonkey n'est sûrement pas installé ou est désactivé : reprends l'étape 1.

**Le graphique ou la moyenne ne sont pas corrects.**
Le calcul dépend de la façon dont MBN affiche les notes. Si tu vois une erreur, ouvre une *issue* sur ce dépôt GitHub en décrivant ce que tu vois.

---

## 🔄 Mises à jour

Tampermonkey vérifie automatiquement s'il existe une nouvelle version du script et l'installe à ta place. Tu n'as rien à faire.

## 🗑️ Désinstaller

Clique sur l'icône Tampermonkey → **Tableau de bord** → clique sur la corbeille 🗑️ à côté de *MonBureauNumérique Average*.

---

## ℹ️ Informations

- **Fonctionne sur :** `monbureaunumerique.fr`
- **Auteur :** [Mimi_740101](https://greasyfork.org/fr/users/1669434-mimi-740101)
- **Installation :** [Greasy Fork](https://greasyfork.org/fr/scripts/608677-monbureaunum%C3%A9rique-average)
- **Projet non officiel :** ce script n'est ni créé, ni soutenu par MonBureauNumérique.
