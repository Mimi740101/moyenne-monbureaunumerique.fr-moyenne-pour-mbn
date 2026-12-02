// ==UserScript==
// @name           MonBureauNumérique Average
// @description    Met une ligne Moyenne dans MBN
// @match          http*://*.monbureaunumerique.fr/*
// @run-at         document-idle
// @author         Mimi740101
// @icon           https://cdn.monbureaunumerique.fr/images/favicon.ico
// @downloadURL    https://github.com/Mimi740101/moyenne-monbureaunumerique.fr-moyenne-pour-mbn/blob/main/MonBureauNum%C3%A9rique%20Moyenne.js
// @updateURL      https://github.com/Mimi740101/moyenne-monbureaunumerique.fr-moyenne-pour-mbn/blob/main/MonBureauNum%C3%A9rique%20Moyenne.js
// @version        1.4
// ==/UserScript==

(function () {
    'use strict';
    const hostname = window.location.hostname;

    if (hostname.includes("moodle") || hostname.includes("pronote")) return;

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

            const dataPattern = /var jsonArrayreleveEleve\s*=\s*\{"results"/;
            let data = null;
            for (const script of document.scripts) {
                const text = script.textContent;
                const match = dataPattern.exec(text);
                if (!match) continue;
                data = JSON.parse(extractBalanced(text, match.index + match[0].indexOf("{")));
                break;
            }
            if (!data || !data.results) throw new Error("données introuvables dans la page");

            const decodeHtml = function (html) {
                const textarea = document.createElement("textarea");
                textarea.innerHTML = html || "";
                return textarea.value;
            };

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
})();
