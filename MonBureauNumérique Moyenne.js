// ==UserScript==
// @name           MonBureauNumérique Average
// @description    Met une ligne Moyenne dans MBN et estime la moyenne du BAC
// @match          http*://*.monbureaunumerique.fr/*
// @run-at         document-idle
// @author         Mimi740101
// @icon           https://cdn.monbureaunumerique.fr/images/favicon.ico
// @downloadURL    https://github.com/Mimi740101/moyenne-monbureaunumerique.fr-moyenne-pour-mbn/blob/main/MonBureauNum%C3%A9rique%20Moyenne.js
// @updateURL      https://github.com/Mimi740101/moyenne-monbureaunumerique.fr-moyenne-pour-mbn/blob/main/MonBureauNum%C3%A9rique%20Moyenne.js
// @version        1.7
// ==/UserScript==

(function () {
    'use strict';
    const hostname = window.location.hostname;

    if (hostname.includes("moodle") || hostname.includes("pronote")) return;

    function extractBalanced(text, start) {
        let depth = 0, inString = false, escaped = false;
        for (let i = start; i < text.length; i++) {
            const char = text[i];
            if (inString) {
                if (escaped) escaped = false;
                else if (char === "\\") escaped = true;
                else if (char === '"') inString = false;
            } else if (char === '"') inString = true;
            else if (char === "{") depth++;
            else if (char === "}" && --depth === 0) return text.slice(start, i + 1);
        }
        throw new Error("JSON incomplet");
    }

    // Données du relevé que MBN place dans un <script> de la page Évaluations.
    function readReleveData() {
        const dataPattern = /var jsonArrayreleveEleve\s*=\s*\{"results"/;
        for (const script of document.scripts) {
            const text = script.textContent;
            const match = dataPattern.exec(text);
            if (!match) continue;
            return JSON.parse(extractBalanced(text, match.index + match[0].indexOf("{")));
        }
        return null;
    }

    function decodeHtml(html) {
        const textarea = document.createElement("textarea");
        textarea.innerHTML = html || "";
        return textarea.value;
    }

    (function () {
        const noteElements = document.getElementsByClassName("yui-dt-liner bulletin-note bulletin-note-eleve");

        function averageOf(values) {
            let count = 0, total = 0;
            Object.keys(values).forEach(function (key) {
                total += values[key];
                count++;
            });
            return total / count;
        }

        function formatDecimal(value, twoDecimals = 0) {
            value = !twoDecimals ? Math.round(10 * value) / 10 : Math.round(100 * value) / 100;
            const text = String(value);
            return text.includes(".") ? text : text + ".0";
        }

        if (noteElements == null || noteElements.length === 0) return;

        const subjectAverages = {};

        for (let i = 0; i < noteElements.length; i++) {
            const noteValue = parseFloat(String(noteElements[i].innerText).replace(",", "."));

            const subjectName = document.getElementsByClassName("bulletin-matiere-libelle ellipse fw-700")[i].innerText;

            if (isNaN(noteValue)) continue;

            if (typeof subjectAverages[subjectName] === "undefined") {
                subjectAverages[subjectName] = noteValue;
            } else {
                subjectAverages[subjectName] = averageOf({ previous: subjectAverages[subjectName], current: noteValue });

                const subjectRow = document.getElementsByClassName("bulletin-matiere-libelle ellipse fw-700")[i]
                    .parentElement.parentElement.parentElement.parentElement;

                const homeworkList = subjectRow.getElementsByClassName("list-devoirs-eleve")[0];
                if (homeworkList) {
                    Array.prototype.slice.call(homeworkList.children).forEach(function (item) {
                        item.classList.add("devoir-facultatif");
                        if (item.children[0]) item.children[0].classList.add("devoir-facultatif-note");
                        if (item.children[1]) item.children[1].classList.add("devoir-facultatif-bareme");
                    });
                }

                subjectRow.style.color = "#6e6e6e";
                if (subjectRow.firstChild) {
                    subjectRow.firstChild.style.transform = "translateX(15px)";
                    subjectRow.firstChild.style.boxShadow = "-6px 0 #6e6e6e4f";
                }
            }
        }

        const classAverages = [];
        document.querySelectorAll("td.yui-dt-col-moyenneClasse, td[headers$='-th-moyenneClasse']").forEach(function (cell) {
            const value = parseFloat(String(cell.innerText).replace(",", "."));
            if (!isNaN(value)) classAverages.push(value);
        });
        const classAverageText = classAverages.length
            ? formatDecimal(averageOf(classAverages), 1).replace(".", ",")
            : "";

        const averageRow = document.createElement("tr");
        const userEl = document.getElementsByClassName("user")[0];
        const userName = userEl ? userEl.children[0].innerText : "Élève";
        averageRow.className = "yui-dt-last yui-dt-odd";
        averageRow.innerHTML = `
        <td headers="yui-dt0-th-matiere" class="yui-dt0-col-matiere yui-dt-col-matiere yui-dt-sortable yui-dt-first" style="width:150px;">
            <div class="yui-dt-liner">
                <div class="bulletin-matiere-ligne">
                    <div class="bulletin-matiere-libelle ellipse fw-700" title="MOYENNE">MOYENNE</div>
                    <div class="releve-matiere-professeur f-left c-both ellipse" title="${userName}">${userName}</div>
                </div>
            </div>
        </td>
        <td headers="yui-dt0-th-moyenneEleve" class="yui-dt0-col-moyenneEleve yui-dt-col-moyenneEleve yui-dt-sortable" style="width:30px;">
            <div class="yui-dt-liner bulletin-note bulletin-note-eleve" id="__moyenne__"></div>
        </td>
        <td headers="yui-dt0-th-moyenneClasse" class="yui-dt0-col-moyenneClasse yui-dt-col-moyenneClasse" style="width:30px;">
            <div class="yui-dt-liner bulletin-note" id="__tagsmoy__"></div>
        </td>
        <td headers="yui-dt0-th-moyenneClasseMin" class="yui-dt0-col-moyenneClasseMin yui-dt-col-moyenneClasseMin" style="width:30px;">
            <div class="yui-dt-liner bulletin-note" id="__tagsmin__"></div>
        </td>
        <td headers="yui-dt0-th-moyenneClasseMax" class="yui-dt0-col-moyenneClasseMax yui-dt-col-moyenneClasseMax" style="width:30px;">
            <div class="yui-dt-liner bulletin-note" id="__tagsmax__"></div>
        </td>
        <td headers="yui-dt0-th-nombreDevoirComptabilises" class="yui-dt0-col-nombreDevoirComptabilises yui-dt-col-nombreDevoirComptabilises yui-dt-sortable" style="width:30px;">
            <div class="yui-dt-liner bulletin-note">
                <div class="txt-center" id="__notes__"></div>
            </div>
        </td>
        <td headers="yui-dt0-th-notesEleve" class="yui-dt0-col-notesEleve yui-dt-col-notesEleve yui-dt-last">
            <div class="yui-dt-liner"><div class="list-devoirs-eleve"></div></div>
        </td>`;

        const tableBody = document.getElementsByClassName("yui-dt-data")[0];
        if (tableBody) tableBody.appendChild(averageRow);

        let totalNotes = 0;
        const bulletinNotes = document.getElementsByClassName("yui-dt-liner bulletin-note");
        for (let i = 0; i < bulletinNotes.length; i++) {
            if (String(bulletinNotes[i].innerHTML).includes("txt-center")) {
                const cell = bulletinNotes[i].children[0];
                if (cell.id === "") {
                    const count = parseInt(cell.innerHTML);
                    if (!isNaN(count)) totalNotes += count;
                }
            }
        }

        const overallAverage = averageOf(subjectAverages);
        const overallText = formatDecimal(overallAverage, 1).replace(".", ",");

        const averageEl = document.getElementById("__moyenne__");
        if (averageEl) averageEl.innerHTML = overallText;

        const notesCountEl = document.getElementById("__notes__");
        if (notesCountEl) notesCountEl.appendChild(document.createTextNode(totalNotes));

        const classAverageEl = document.getElementById("__tagsmoy__");
        if (classAverageEl) classAverageEl.innerHTML = classAverageText;

        let lowest = Infinity;
        let highest = -Infinity;
        Object.keys(subjectAverages).forEach(function (subjectName) {
            const subjectAverage = subjectAverages[subjectName];
            if (subjectAverage > highest) highest = subjectAverage;
            if (subjectAverage < lowest) lowest = subjectAverage;
        });

        const lowestEl = document.getElementById("__tagsmin__");
        if (lowestEl) lowestEl.innerHTML = formatDecimal(lowest).replace(".", ",");

        const highestEl = document.getElementById("__tagsmax__");
        if (highestEl) highestEl.innerHTML = formatDecimal(highest).replace(".", ",");
    })();

    (function () {
        const host = document.getElementById("releve-eleve");
        if (!host) return;

        const wrapper = document.createElement("div");
        wrapper.id = "mbn-average-chart";
        wrapper.style.cssText = "max-width:800px;margin:24px 0;padding:12px 16px;border:1px solid #ddd;border-radius:6px;background:#fff;font-family:Arial,sans-serif;";
        const titleEl = document.createElement("div");
        titleEl.textContent = "Évolution de la moyenne générale";
        titleEl.style.cssText = "font-weight:700;font-size:15px;margin-bottom:2px;";
        wrapper.appendChild(titleEl);
        host.insertAdjacentElement("afterend", wrapper);

        const addNote = function (text) {
            const paragraph = document.createElement("div");
            paragraph.textContent = text;
            paragraph.style.cssText = "font-size:12px;color:#777;margin-top:4px;";
            wrapper.appendChild(paragraph);
        };

        try {
            const data = readReleveData();
            if (!data || !data.results) throw new Error("données introuvables dans la page");

            const dayOf = function (note) {
                let date = null;
                const frMatch = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(note.dateDevoir));
                const isoMatch = /(\d{4})-(\d{2})-(\d{2})/.exec(String(note.dateDevoir));
                if (frMatch) date = new Date(+frMatch[3], +frMatch[2] - 1, +frMatch[1]);
                else if (isoMatch) date = new Date(+isoMatch[1], +isoMatch[2] - 1, +isoMatch[3]);
                else if (note.dateDevoirTimestamp) date = new Date(Number(note.dateDevoirTimestamp));
                if (!date || isNaN(date.getTime())) return NaN;
                return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
            };

            const subjects = data.results
                .filter(function (row) { return !row.ligneMoyennesGenerales; })
                .map(function (row) {
                    return {
                        name: decodeHtml(row.matiere),
                        official: parseFloat(String(row.moyenneEleve || "").replace(",", ".")),
                        notes: (row.notesEleve || [])
                            .filter(function (note) {
                                return note.devoirComptabilisable && note.valeur !== null && note.valeur !== undefined && note.bareme > 0;
                            })
                            .map(function (note) {
                                return {
                                    time: dayOf(note),
                                    title: decodeHtml(note.titreDevoir),
                                    value: note.valeur,
                                    scale: note.bareme,
                                    coef: Number(note.coefficient) || 1
                                };
                            })
                    };
                });

            const allTimes = [].concat.apply([], subjects.map(function (subject) {
                return subject.notes.map(function (note) { return note.time; });
            }));
            const days = allTimes
                .filter(function (time, index) { return !isNaN(time) && allTimes.indexOf(time) === index; })
                .sort(function (a, b) { return a - b; });

            if (days.length < 2) {
                addNote("Pas assez de notes datées pour tracer une courbe.");
                return;
            }

            const points = days.map(function (time, index) {
                const isLast = index === days.length - 1;
                const subjectAverages = [];
                subjects.forEach(function (subject) {
                    const notesUpToNow = subject.notes.filter(function (note) { return note.time <= time; });
                    if (!notesUpToNow.length) return;
                    let subjectAverage;
                    if (isLast && !isNaN(subject.official)) {
                        subjectAverage = subject.official;
                    } else {
                        const weightedSum = notesUpToNow.reduce(function (sum, note) { return sum + note.coef * note.value; }, 0);
                        const weightedMax = notesUpToNow.reduce(function (sum, note) { return sum + note.coef * note.scale; }, 0);
                        subjectAverage = weightedSum / weightedMax * 20;
                    }
                    subjectAverages.push(subjectAverage);
                });
                const addedNotes = [];
                subjects.forEach(function (subject) {
                    subject.notes.filter(function (note) { return note.time === time; }).forEach(function (note) {
                        addedNotes.push({ subject: subject.name, title: note.title, value: note.value, scale: note.scale, coef: note.coef });
                    });
                });
                return {
                    time: time,
                    average: subjectAverages.reduce(function (sum, value) { return sum + value; }, 0) / subjectAverages.length,
                    subjectCount: subjectAverages.length,
                    addedNotes: addedNotes
                };
            });

            addNote("Moyenne /20 calculée à partir des notes datées. Passe la souris sur la courbe pour le détail.");

            const chartBox = document.createElement("div");
            chartBox.style.cssText = "position:relative;margin-top:8px;";
            wrapper.appendChild(chartBox);

            const SVG_NS = "http://www.w3.org/2000/svg";
            const createSvgElement = function (tag, attributes, parent) {
                const element = document.createElementNS(SVG_NS, tag);
                for (const key in attributes) element.setAttribute(key, attributes[key]);
                if (parent) parent.appendChild(element);
                return element;
            };

            const chartWidth = 800, chartHeight = 300;
            const marginLeft = 46, marginRight = 24, marginTop = 20, marginBottom = 38;
            const plotWidth = chartWidth - marginLeft - marginRight;
            const plotHeight = chartHeight - marginTop - marginBottom;
            const firstTime = points[0].time, lastTime = points[points.length - 1].time;
            const xScale = function (time) { return marginLeft + (time - firstTime) / (lastTime - firstTime) * plotWidth; };

            const averages = points.map(function (point) { return point.average; });
            let yMin = Math.max(0, Math.floor(Math.min.apply(null, averages) - 0.5));
            let yMax = Math.min(20, Math.ceil(Math.max.apply(null, averages) + 0.5));
            if (yMax - yMin < 2) { yMin = Math.max(0, yMin - 1); yMax = Math.min(20, yMax + 1); }
            if (yMax - yMin < 2) yMin = Math.max(0, yMax - 2);
            const yScale = function (value) { return marginTop + (yMax - value) / (yMax - yMin) * plotHeight; };

            const svg = createSvgElement("svg", { viewBox: "0 0 " + chartWidth + " " + chartHeight, width: "100%" }, chartBox);
            svg.style.cssText = "display:block;max-width:" + chartWidth + "px;height:auto;";

            const tickStep = (yMax - yMin) > 8 ? 2 : 1;
            for (let value = yMin; value <= yMax; value += tickStep) {
                createSvgElement("line", { x1: marginLeft, x2: chartWidth - marginRight, y1: yScale(value), y2: yScale(value), stroke: "#e6e6e6" }, svg);
                const label = createSvgElement("text", { x: marginLeft - 8, y: yScale(value) + 4, "text-anchor": "end", "font-size": "11", fill: "#777" }, svg);
                label.textContent = value;
            }

            const DAY_MS = 86400000;
            const spanDays = Math.round((lastTime - firstTime) / DAY_MS);
            const tickEvery = Math.max(1, Math.ceil(spanDays / 8));
            const startDate = new Date(firstTime);
            for (let dayOffset = 0; dayOffset <= spanDays; dayOffset += tickEvery) {
                const tickTime = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + dayOffset).getTime();
                const label = createSvgElement("text", { x: xScale(tickTime), y: chartHeight - marginBottom + 18, "text-anchor": "middle", "font-size": "11", fill: "#777" }, svg);
                label.textContent = new Date(tickTime).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" });
            }

            const baseY = marginTop + plotHeight;
            let areaPath = "M" + xScale(points[0].time) + "," + baseY;
            points.forEach(function (point) { areaPath += " L" + xScale(point.time) + "," + yScale(point.average); });
            areaPath += " L" + xScale(points[points.length - 1].time) + "," + baseY + " Z";
            createSvgElement("path", { d: areaPath, fill: "#009378", "fill-opacity": "0.08" }, svg);
            createSvgElement("polyline", {
                points: points.map(function (point) { return xScale(point.time) + "," + yScale(point.average); }).join(" "),
                fill: "none", stroke: "#009378", "stroke-width": "2.5", "stroke-linejoin": "round"
            }, svg);
            points.forEach(function (point) {
                createSvgElement("circle", { cx: xScale(point.time), cy: yScale(point.average), r: 3.5, fill: "#009378", stroke: "#fff", "stroke-width": "1.5" }, svg);
            });

            const guideLine = createSvgElement("line", { y1: marginTop, y2: baseY, stroke: "#999", "stroke-dasharray": "4 3", visibility: "hidden" }, svg);
            const hoverDot = createSvgElement("circle", { r: 6.5, fill: "#009378", stroke: "#fff", "stroke-width": "2", visibility: "hidden" }, svg);

            const tooltip = document.createElement("div");
            tooltip.style.cssText = "position:absolute;display:none;pointer-events:none;z-index:1000;max-width:340px;padding:8px 10px;border-radius:5px;background:#222;color:#fff;font-size:12px;line-height:1.4;box-shadow:0 2px 8px rgba(0,0,0,.3);";
            chartBox.appendChild(tooltip);

            const formatAverage = function (value) { return value.toFixed(2).replace(".", ","); };
            const formatNumber = function (value) { return String(value).replace(".", ","); };
            const longDate = function (time) {
                return new Date(time).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
            };
            const shortDate = function (time) {
                return new Date(time).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" });
            };

            function showTooltip(index) {
                const point = points[index];
                tooltip.replaceChildren();
                const addLine = function (text, style) {
                    const line = document.createElement("div");
                    line.textContent = text;
                    if (style) line.style.cssText = style;
                    tooltip.appendChild(line);
                };
                addLine(longDate(point.time), "font-weight:700;margin-bottom:2px;");
                addLine("Moyenne générale : " + formatAverage(point.average), "font-size:14px;font-weight:700;");
                if (index > 0) {
                    const delta = point.average - points[index - 1].average;
                    const isFlat = Math.abs(delta) < 0.005;
                    addLine((isFlat ? "= " : delta > 0 ? "▲ +" : "▼ −") + formatAverage(Math.abs(delta)) + " depuis le " + shortDate(points[index - 1].time),
                        "color:" + (isFlat ? "#ccc" : delta > 0 ? "#7be0c6" : "#ff9a9a") + ";");
                }
                addLine(point.subjectCount + " matière" + (point.subjectCount > 1 ? "s" : "") + " notée" + (point.subjectCount > 1 ? "s" : ""), "opacity:.7;");
                addLine("Notes de ce jour :", "margin-top:6px;font-weight:700;");
                point.addedNotes.slice(0, 6).forEach(function (note) {
                    addLine(note.subject + " · " + note.title + " : " + formatNumber(note.value) + "/" + formatNumber(note.scale) + " (coef " + formatNumber(note.coef) + ")", "margin-top:1px;");
                });
                if (point.addedNotes.length > 6) addLine("+ " + (point.addedNotes.length - 6) + " autre(s)", "opacity:.7;");

                const rect = svg.getBoundingClientRect();
                const pointX = xScale(point.time) / chartWidth * rect.width;
                const pointY = yScale(point.average) / chartHeight * rect.height;
                tooltip.style.display = "block";
                let left = pointX + 14;
                if (left + tooltip.offsetWidth > rect.width) left = pointX - tooltip.offsetWidth - 14;
                tooltip.style.left = Math.max(0, left) + "px";
                tooltip.style.top = Math.max(0, Math.min(pointY + 14, rect.height - tooltip.offsetHeight)) + "px";

                guideLine.setAttribute("x1", xScale(point.time));
                guideLine.setAttribute("x2", xScale(point.time));
                guideLine.setAttribute("visibility", "visible");
                hoverDot.setAttribute("cx", xScale(point.time));
                hoverDot.setAttribute("cy", yScale(point.average));
                hoverDot.setAttribute("visibility", "visible");
            }

            function hideTooltip() {
                tooltip.style.display = "none";
                guideLine.setAttribute("visibility", "hidden");
                hoverDot.setAttribute("visibility", "hidden");
            }

            svg.addEventListener("pointermove", function (event) {
                const rect = svg.getBoundingClientRect();
                const mouseX = (event.clientX - rect.left) / rect.width * chartWidth;
                let closestIndex = 0, closestDistance = Infinity;
                points.forEach(function (point, index) {
                    const distance = Math.abs(xScale(point.time) - mouseX);
                    if (distance < closestDistance) { closestDistance = distance; closestIndex = index; }
                });
                showTooltip(closestIndex);
            });
            svg.addEventListener("pointerleave", hideTooltip);
        } catch (error) {
            addNote("Erreur du graphique : " + error.message);
        }
    })();
    // ===== Estimation de la moyenne du BAC (voies générale et technologique) =====
    // Coefficients officiels à partir de la session 2027 (education.gouv.fr) :
    // contrôle continu 40, épreuves 60, options en supplément (coef 2 par année suivie).
    // Voie techno : les maths (3+3) remplacent l'enseignement scientifique, philo coef 4, grand oral coef 12.
    (function () {
        const STORAGE_KEY = "mbn-average-bac-config";
        const MENTIONS = [
            [18, "Très bien avec félicitations du jury"],
            [16, "Très bien"],
            [14, "Bien"],
            [12, "Assez bien"],
            [10, "Admis sans mention"],
            [8, "Second groupe (oral de rattrapage)"],
            [0, "Ajourné"]
        ];

        // Rôles : une matière MBN par rôle. Les regex servent à deviner la matière automatiquement.
        const ROLES = [
            { key: "hg", label: "Histoire-géographie", guess: /HISTOIRE.*GEO|HIST.*GEO/, exclude: /GEOPOL|SC\.?\s*POL|SPE/ },
            { key: "lva", label: "Langue vivante A", guess: /LV ?1|LVA|LANGUE VIVANTE A/ },
            { key: "lvb", label: "Langue vivante B", guess: /LV ?2|LVB|LANGUE VIVANTE B/ },
            { key: "es", label: "Enseignement scientifique", guess: /ENS.*SCIENTIF/ },
            { key: "eps", label: "EPS", guess: /SPORT|^EPS\b|E\.P\.S/ },
            { key: "emc", label: "EMC", guess: /MORAL|\bEMC\b/ },
            { key: "fr", label: "Français", guess: /FRANCAIS/, exclude: /LANGUES|LLCER|LITT\.? ?LANG/ },
            { key: "maths", label: "Mathématiques", guess: /MATH/, exclude: /EXPERT|COMPL/, shared: true },
            { key: "philo", label: "Philosophie", guess: /PHILO/, exclude: /HUMANIT|HLP/ },
            { key: "spe1", label: "Spécialité 1 (gardée en Tle)", spe: 0 },
            { key: "spe2", label: "Spécialité 2 (gardée en Tle)", spe: 1 },
            { key: "speAb", label: "Spécialité abandonnée en fin de 1re", spe: 2 },
            { key: "opt1", label: "Option 1", guess: /EXPERT|COMPLEMENT|DROIT|LATIN|GREC|LCA|EURO|SECTION|THEATRE|CINEMA|MUSIQUE|ARTS PLAST|LV ?3|LVC/, exclude: /SPE/ },
            { key: "opt2", label: "Option 2" }
        ];
        const SPE_GUESS = /SPE|SPECIALITE|PHYSIQUE.?CHIMIE|SCIENCES? (DE LA )?VIE|S\.?V\.?T|SC\.? ?ECO|\bSES\b|GEOPOL|HGGSP|HUMANIT|\bHLP\b|LLCER|LITT\.? ?LANG|LANGUES.*LITT|NUMERIQUE|\bNSI\b|INGENIEUR|BIOLOGIE|EPPCS|^MATHEMATIQUES$|^MATHS?$/;

        const normalize = function (text) {
            return String(text).normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().trim();
        };
        const parseGrade = function (text) {
            const value = parseFloat(String(text).replace(",", ".").trim());
            return isNaN(value) || value < 0 || value > 20 ? null : value;
        };
        const fmt = function (value, digits) {
            return value.toFixed(digits === undefined ? 2 : digits).replace(".", ",");
        };

        // --- Moyennes par matière de la période affichée ---
        function readSubjectAverages() {
            const result = {};
            let data = null;
            try { data = readReleveData(); } catch (error) { data = null; }
            if (data && data.results) {
                data.results.forEach(function (row) {
                    if (row.ligneMoyennesGenerales) return;
                    const name = decodeHtml(row.matiere).trim();
                    let average = parseFloat(String(row.moyenneEleve || "").replace(",", "."));
                    if (isNaN(average)) {
                        let sum = 0, max = 0;
                        (row.notesEleve || []).forEach(function (note) {
                            if (!note.devoirComptabilisable || note.valeur === null || note.valeur === undefined || !(note.bareme > 0)) return;
                            const coef = Number(note.coefficient) || 1;
                            sum += coef * note.valeur;
                            max += coef * note.bareme;
                        });
                        if (max > 0) average = sum / max * 20;
                    }
                    if (name && !isNaN(average)) result[name] = average;
                });
                return result;
            }
            // Repli : lecture du tableau affiché.
            const names = document.getElementsByClassName("bulletin-matiere-libelle ellipse fw-700");
            const notes = document.getElementsByClassName("yui-dt-liner bulletin-note bulletin-note-eleve");
            for (let i = 0; i < notes.length && i < names.length; i++) {
                if (notes[i].id === "__moyenne__") continue;
                const value = parseFloat(String(notes[i].innerText).replace(",", "."));
                const name = String(names[i].innerText).trim();
                if (name && name !== "MOYENNE" && !isNaN(value) && result[name] === undefined) result[name] = value;
            }
            return result;
        }

        const subjectAverages = readSubjectAverages();
        const subjectNames = Object.keys(subjectAverages);
        if (!subjectNames.length) return;

        // --- Réglages sauvegardés dans le navigateur ---
        function loadConfig() {
            let config = {};
            try { config = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch (error) { config = {}; }
            config.classe = ["2nde", "1re", "tle"].indexOf(config.classe) >= 0 ? config.classe : "tle";
            config.voie = config.voie === "techno" ? "techno" : "generale";
            config.college = config.college === true;
            config.map = config.map || {};
            config.optYears = config.optYears || {};
            config.manual = config.manual || {};
            config.open = config.open || {};
            return config;
        }
        function saveConfig() {
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(config)); } catch (error) { /* stockage indisponible */ }
        }
        const config = loadConfig();

        // Devine la matière MBN de chaque rôle (tant que l'élève n'a rien choisi).
        function guessMapping() {
            const used = {};
            const guessed = {};
            const speCandidates = subjectNames.filter(function (name) {
                const n = normalize(name);
                return SPE_GUESS.test(n) && !/EXPERT|COMPL|ENS.*SCIENTIF/.test(n);
            });
            ROLES.forEach(function (role) {
                if (role.spe !== undefined) {
                    if (role.key === "speAb" && config.classe === "tle") return;
                    const name = speCandidates[role.spe];
                    if (name) { guessed[role.key] = name; used[name] = true; }
                }
            });
            ROLES.forEach(function (role) {
                if (!role.guess) return;
                const name = subjectNames.find(function (candidate) {
                    const n = normalize(candidate);
                    return (role.shared || !used[candidate]) && role.guess.test(n) && !(role.exclude && role.exclude.test(n));
                });
                if (name) { guessed[role.key] = name; used[name] = true; }
            });
            // Langues sans "LV1/LV2" dans le nom : anglais en LVA, une autre langue en LVB.
            const languages = subjectNames.filter(function (name) {
                return !used[name] && /ANGLAIS|ESPAGNOL|ALLEMAND|ITALIEN|PORTUGAIS|CHINOIS|ARABE|RUSSE|BRETON|OCCITAN/.test(normalize(name));
            });
            if (!guessed.lva && languages.length) {
                const english = languages.find(function (name) { return /ANGLAIS/.test(normalize(name)); }) || languages[0];
                guessed.lva = english;
                languages.splice(languages.indexOf(english), 1);
            }
            if (!guessed.lvb && languages.length) guessed.lvb = languages[0];
            return guessed;
        }

        function subjectFor(roleKey, guessed) {
            const chosen = config.map[roleKey];
            if (chosen === "") return null; // "aucune" choisi explicitement
            const name = chosen !== undefined ? chosen : guessed[roleKey];
            return name && subjectAverages[name] !== undefined ? name : null;
        }

        // --- Liste des notes qui composent le bac ---
        function buildLines(guessed) {
            const lines = [];
            const add = function (id, label, coef, group, role, year) {
                lines.push({ id: id, label: label, coef: coef, group: group, role: role, year: year });
            };
            add("hg_1re", "Histoire-géo (1re)", 3, "cc", "hg", "1re");
            add("hg_tle", "Histoire-géo (Tle)", 3, "cc", "hg", "tle");
            add("lva_1re", "Langue vivante A (1re)", 3, "cc", "lva", "1re");
            add("lva_tle", "Langue vivante A (Tle)", 3, "cc", "lva", "tle");
            add("lvb_1re", "Langue vivante B (1re)", 3, "cc", "lvb", "1re");
            add("lvb_tle", "Langue vivante B (Tle)", 3, "cc", "lvb", "tle");
            const techno = config.voie === "techno";
            if (techno) {
                add("mathcc_1re", "Mathématiques (1re)", 3, "cc", "maths", "1re");
                add("mathcc_tle", "Mathématiques (Tle)", 3, "cc", "maths", "tle");
            } else {
                add("es_1re", "Enseignement scientifique (1re)", 3, "cc", "es", "1re");
                add("es_tle", "Enseignement scientifique (Tle)", 3, "cc", "es", "tle");
            }
            add("emc_1re", "EMC (1re)", 1, "cc", "emc", "1re");
            add("emc_tle", "EMC (Tle)", 1, "cc", "emc", "tle");
            add("eps", "EPS (Tle)", 6, "cc", "eps", "tle");
            add("speAb", "Spécialité abandonnée (moyenne de 1re)", 8, "cc", "speAb", "1re");
            add("fr_ecrit", "Français écrit (épreuve anticipée)", 5, "final", "fr", "1re");
            add("fr_oral", "Français oral (épreuve anticipée)", 5, "final", "fr", "1re");
            add("maths", "Mathématiques (épreuve anticipée)", 2, "final", "maths", "1re");
            add("philo", "Philosophie", techno ? 4 : 8, "final", "philo", "tle");
            add("spe1", "Spécialité 1" + (subjectFor("spe1", guessed) ? " · " + subjectFor("spe1", guessed) : ""), 16, "final", "spe1", "tle");
            add("spe2", "Spécialité 2" + (subjectFor("spe2", guessed) ? " · " + subjectFor("spe2", guessed) : ""), 16, "final", "spe2", "tle");
            add("go", "Grand oral", techno ? 12 : 8, "final", null, "tle");
            ["opt1", "opt2"].forEach(function (key, index) {
                const name = subjectFor(key, guessed);
                if (!name) return;
                const label = "Option " + (index + 1) + " · " + name;
                if (config.optYears[key] === 2) add(key + "_1re", label + " (1re)", 2, "option", key, "1re");
                add(key + "_tle", label + " (Tle)", 2, "option", key, "tle");
            });
            return lines;
        }

        // Valeur retenue pour chaque ligne et son origine.
        function resolve(lines, guessed) {
            const values = {};
            const allAverages = subjectNames.map(function (name) { return subjectAverages[name]; });
            const generalAverage = allAverages.reduce(function (a, b) { return a + b; }, 0) / allAverages.length;
            lines.forEach(function (line) {
                const manual = parseGrade(config.manual[line.id]);
                if (manual !== null) { values[line.id] = { value: manual, source: "Saisie", real: true }; return; }
                if (line.id === "go") return; // traité après les spécialités
                const name = line.role ? subjectFor(line.role, guessed) : null;
                if (name) {
                    const isCurrentYear = line.year === config.classe;
                    values[line.id] = {
                        value: subjectAverages[name],
                        source: isCurrentYear ? "MBN" : "Estimée (moyenne " + { "2nde": "de 2nde", "1re": "de 1re", tle: "de Tle" }[config.classe] + ")",
                        real: isCurrentYear
                    };
                    return;
                }
                values[line.id] = { value: generalAverage, source: "Estimée (moyenne générale)", real: false };
            });
            if (!values.go) {
                const spes = [values.spe1, values.spe2].filter(Boolean);
                values.go = {
                    value: spes.reduce(function (sum, item) { return sum + item.value; }, 0) / spes.length,
                    source: "Estimée (moyenne des spécialités)",
                    real: false
                };
            }
            return values;
        }

        // --- Affichage ---
        const panel = document.createElement("div");
        panel.id = "mbn-average-bac";
        const markerStyle = document.createElement("style");
        markerStyle.textContent = "#mbn-average-bac summary::-webkit-details-marker{display:none}#mbn-average-bac summary::marker{content:''}";
        panel.appendChild(markerStyle);
        panel.style.cssText = "max-width:800px;margin:24px 0;padding:12px 16px;border:1px solid #ddd;border-radius:6px;background:#fff;font-family:Arial,sans-serif;font-size:13px;color:#222;";
        const anchor = document.getElementById("mbn-average-chart") || document.getElementById("releve-eleve");
        if (anchor) anchor.insertAdjacentElement("afterend", panel);
        else {
            const tableBody = document.getElementsByClassName("yui-dt-data")[0];
            const table = tableBody && tableBody.closest("table");
            if (!table) return;
            table.insertAdjacentElement("afterend", panel);
        }

        const el = function (tag, style, text) {
            const element = document.createElement(tag);
            if (style) element.style.cssText = style;
            if (text !== undefined) element.textContent = text;
            return element;
        };

        function makeDetails(key, title, defaultOpen) {
            const details = el("details", "margin-top:10px;");
            details.open = config.open[key] !== undefined ? config.open[key] : defaultOpen;
            // Flèche explicite : la feuille de style de MBN masque le marqueur natif de <summary>.
            const summary = el("summary", "cursor:pointer;font-weight:700;list-style:none;display:flex;align-items:center;gap:6px;user-select:none;");
            const arrow = el("span", "display:inline-block;width:12px;color:#009378;font-size:11px;transition:transform .15s;", "▶");
            summary.appendChild(arrow);
            summary.appendChild(el("span", null, title));
            const updateArrow = function () { arrow.style.transform = details.open ? "rotate(90deg)" : "none"; };
            updateArrow();
            details.addEventListener("toggle", function () { updateArrow(); config.open[key] = details.open; saveConfig(); });
            details.appendChild(summary);
            return details;
        }

        const PANEL_STYLE = panel.style.cssText;
        // Case à cocher « Je suis au collège » : masque l'estimation du BAC (choix gardé dans le navigateur).
        function collegeCheckbox() {
            const label = el("label", "display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:400;color:#555;cursor:pointer;white-space:nowrap;user-select:none;");
            const box = el("input", "margin:0;cursor:pointer;accent-color:#009378;");
            box.type = "checkbox";
            box.checked = config.college;
            box.addEventListener("change", function () { config.college = box.checked; saveConfig(); render(); });
            label.appendChild(box);
            label.appendChild(el("span", null, "Je suis au collège (masquer l'estimation du BAC)"));
            return label;
        }

        // Collège : l'encadré se réduit à la case à cocher, pour pouvoir le réafficher.
        function renderCollege() {
            panel.replaceChildren(markerStyle);
            panel.style.cssText = "max-width:800px;margin:12px 0;font-family:Arial,sans-serif;";
            panel.appendChild(collegeCheckbox());
        }

        function render() {
            if (config.college) { renderCollege(); return; }
            panel.style.cssText = PANEL_STYLE;
            const guessed = guessMapping();
            const lines = buildLines(guessed);
            const values = resolve(lines, guessed);

            let total = 0, totalCoef = 0, realCoef = 0;
            const parts = { cc: [0, 0], final: [0, 0], option: [0, 0] };
            lines.forEach(function (line) {
                const item = values[line.id];
                total += item.value * line.coef;
                totalCoef += line.coef;
                parts[line.group][0] += item.value * line.coef;
                parts[line.group][1] += line.coef;
                if (item.real) realCoef += line.coef;
            });
            const bacAverage = total / totalCoef;
            const mention = MENTIONS.find(function (entry) { return bacAverage >= entry[0]; })[1];
            const color = bacAverage >= 10 ? "#009378" : bacAverage >= 8 ? "#d98c00" : "#c0392b";

            panel.replaceChildren(markerStyle);
            const header = el("div", "display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:6px;");
            header.appendChild(el("div", "font-weight:700;font-size:15px;", "Estimation de la moyenne du BAC (voie " + (config.voie === "techno" ? "technologique" : "générale") + ")"));
            header.appendChild(collegeCheckbox());
            panel.appendChild(header);

            const result = el("div", "display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;");
            result.appendChild(el("span", "font-size:28px;font-weight:700;color:" + color + ";", fmt(bacAverage) + " / 20"));
            result.appendChild(el("span", "font-size:14px;font-weight:700;color:" + color + ";", mention));
            panel.appendChild(result);

            const summary = [
                "Contrôle continu (40 %) : " + fmt(parts.cc[0] / parts.cc[1]),
                "Épreuves (60 %) : " + fmt(parts.final[0] / parts.final[1])
            ];
            if (parts.option[1]) summary.push("Options : " + fmt(parts.option[0] / parts.option[1]));
            panel.appendChild(el("div", "margin-top:4px;color:#444;", summary.join("  ·  ")));
            panel.appendChild(el("div", "font-size:12px;color:#777;margin-top:4px;",
                Math.round(realCoef / totalCoef * 100) + " % des coefficients reposent sur tes moyennes de cette année ou sur des notes saisies. " +
                "Le reste est estimé : saisis tes notes connues ci-dessous pour affiner. " +
                "Basé sur la période affichée par MBN et les coefficients officiels du bac 2027."));

            // Tableau détaillé, avec saisie manuelle.
            const detailBox = makeDetails("detail", "Détail et saisie des notes", false);
            const table = el("table", "border-collapse:collapse;width:100%;margin-top:6px;");
            const head = el("tr", "text-align:left;color:#777;font-size:12px;");
            ["Épreuve", "Coef", "Note /20", "Origine"].forEach(function (title) {
                head.appendChild(el("th", "padding:3px 6px;border-bottom:1px solid #ddd;", title));
            });
            table.appendChild(head);
            const groupTitles = { cc: "Contrôle continu", final: "Épreuves terminales et anticipées", option: "Options (en supplément)" };
            let currentGroup = null;
            lines.forEach(function (line) {
                if (line.group !== currentGroup) {
                    currentGroup = line.group;
                    const groupRow = el("tr");
                    const cell = el("td", "padding:8px 6px 3px;font-weight:700;color:#009378;", groupTitles[currentGroup]);
                    cell.colSpan = 4;
                    groupRow.appendChild(cell);
                    table.appendChild(groupRow);
                }
                const item = values[line.id];
                const row = el("tr");
                row.appendChild(el("td", "padding:3px 6px;border-bottom:1px solid #f0f0f0;", line.label));
                row.appendChild(el("td", "padding:3px 6px;border-bottom:1px solid #f0f0f0;", String(line.coef)));
                const inputCell = el("td", "padding:3px 6px;border-bottom:1px solid #f0f0f0;");
                const input = el("input", "width:60px;padding:2px 4px;border:1px solid #ccc;border-radius:3px;font-size:13px;");
                input.type = "text";
                input.inputMode = "decimal";
                input.placeholder = fmt(item.value);
                input.title = "Laisse vide pour utiliser la valeur estimée";
                if (config.manual[line.id] !== undefined) input.value = config.manual[line.id];
                input.addEventListener("change", function () {
                    const text = input.value.trim();
                    if (text === "") delete config.manual[line.id];
                    else if (parseGrade(text) === null) { input.style.borderColor = "#c0392b"; return; }
                    else config.manual[line.id] = text;
                    saveConfig();
                    render();
                });
                inputCell.appendChild(input);
                row.appendChild(inputCell);
                row.appendChild(el("td", "padding:3px 6px;border-bottom:1px solid #f0f0f0;color:" + (item.real ? "#222" : "#999") + ";", item.source));
                table.appendChild(row);
            });
            detailBox.appendChild(table);
            panel.appendChild(detailBox);

            // Réglages : classe et correspondance des matières.
            const settingsBox = makeDetails("settings", "Réglages (classe, spécialités, options)", false);
            const grid = el("div", "display:grid;grid-template-columns:max-content 1fr;gap:4px 10px;align-items:center;margin-top:6px;");
            const addSelect = function (labelText, options, current, onChange) {
                grid.appendChild(el("label", "color:#444;", labelText));
                const select = el("select", "padding:2px;font-size:13px;max-width:320px;");
                options.forEach(function (option) {
                    const optionEl = el("option", null, option[1]);
                    optionEl.value = option[0];
                    if (option[0] === current) optionEl.selected = true;
                    select.appendChild(optionEl);
                });
                select.addEventListener("change", function () { onChange(select.value); saveConfig(); render(); });
                grid.appendChild(select);
            };
            addSelect("Classe cette année", [["college", "Collège (masquer l'estimation du BAC)"], ["2nde", "Seconde"], ["1re", "Première"], ["tle", "Terminale"]],
                config.college ? "college" : config.classe, function (value) {
                    if (value === "college") config.college = true;
                    else { config.college = false; config.classe = value; }
                });
            addSelect("Voie", [["generale", "Générale"], ["techno", "Technologique"]], config.voie, function (value) { config.voie = value; });
            const subjectOptions = [["", "(aucune)"]].concat(subjectNames.map(function (name) { return [name, name]; }));
            ROLES.forEach(function (role) {
                if (role.key === "speAb" && config.classe === "tle") return; // plus sur MBN en Tle : à saisir
                if (role.key === "es" && config.voie === "techno") return;
                const chosen = config.map[role.key];
                const current = chosen !== undefined ? chosen : (guessed[role.key] || "");
                addSelect(role.label, subjectOptions, current, function (value) { config.map[role.key] = value; });
                if ((role.key === "opt1" || role.key === "opt2") && current) {
                    addSelect("  suivie en", [["1", "Terminale seulement, ou section euro (coef 2)"], ["2", "1re et Terminale (coef 4)"]],
                        String(config.optYears[role.key] || 1), function (value) { config.optYears[role.key] = Number(value); });
                }
            });
            settingsBox.appendChild(grid);
            settingsBox.appendChild(el("div", "font-size:12px;color:#777;margin-top:6px;",
                "Section européenne : choisis la matière de la section (langue ou DNL) comme option, suivie en Terminale seulement (évaluation spécifique, coef 2). " +
                "En Seconde, tout est une projection à partir de tes moyennes actuelles. " +
                "Les réglages et notes saisies restent dans ton navigateur. En Terminale, saisis dans le détail ta moyenne de 1re de la spécialité abandonnée et tes notes du bac de français et de maths."));
            const reset = el("button", "margin-top:6px;font-size:12px;cursor:pointer;", "Tout réinitialiser");
            reset.type = "button";
            reset.addEventListener("click", function () {
                config.map = {}; config.optYears = {}; config.manual = {};
                saveConfig();
                render();
            });
            settingsBox.appendChild(reset);
            panel.appendChild(settingsBox);
        }

        render();
    })();
})();
