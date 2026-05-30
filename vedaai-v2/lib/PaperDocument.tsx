import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import { Paper } from "./types";

const S = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 10,
    paddingTop: 44,
    paddingBottom: 50,
    paddingHorizontal: 52,
    color: "#111",
    backgroundColor: "#fff",
  },
  /* Header */
  schoolName:  { fontSize: 15, fontFamily: "Helvetica-Bold", textAlign: "center", marginBottom: 3 },
  subLine:     { fontSize: 11, textAlign: "center", marginBottom: 2 },
  divider:     { borderBottomWidth: 0.75, borderBottomColor: "#ccc", marginVertical: 9 },
  metaRow:     { flexDirection: "row", justifyContent: "space-between", fontSize: 10, marginBottom: 5 },
  notice:      { fontSize: 9, fontFamily: "Helvetica-Oblique", color: "#444", marginBottom: 10 },
  /* Student info */
  infoRow:     { flexDirection: "row", alignItems: "flex-end", marginBottom: 6, fontSize: 10 },
  infoLabel:   { width: 90 },
  infoLine:    { flex: 1, borderBottomWidth: 0.5, borderBottomColor: "#888", height: 13 },
  infoLineShort: { width: 130, borderBottomWidth: 0.5, borderBottomColor: "#888", height: 13 },
  infoLineXS:  { width: 90, borderBottomWidth: 0.5, borderBottomColor: "#888", height: 13 },
  /* Sections */
  sectionTitle:       { fontSize: 12, fontFamily: "Helvetica-Bold", marginTop: 14, marginBottom: 2 },
  sectionInstruction: { fontSize: 8.5, fontFamily: "Helvetica-Oblique", color: "#666", marginBottom: 7 },
  /* Questions */
  qRow:    { flexDirection: "row", marginBottom: 9, alignItems: "flex-start" },
  qNum:    { width: 20, fontSize: 10, fontFamily: "Helvetica-Bold", paddingTop: 1 },
  qBody:   { flex: 1 },
  qText:   { fontSize: 10, lineHeight: 1.45 },
  qMeta:   { flexDirection: "row", alignItems: "center", marginTop: 3, gap: 6 },
  badge:   { fontSize: 7, fontFamily: "Helvetica-Bold", paddingHorizontal: 5, paddingVertical: 2, borderRadius: 4, textTransform: "uppercase" },
  marks:   { fontSize: 8.5, color: "#666" },
  optGrid: { flexDirection: "row", flexWrap: "wrap", marginTop: 4 },
  opt:     { width: "50%", fontSize: 9, marginBottom: 2 },
  /* Footer */
  endLine:    { marginTop: 18, paddingTop: 8, borderTopWidth: 0.75, borderTopColor: "#ccc", textAlign: "center", fontSize: 10, fontFamily: "Helvetica-Bold" },
  /* Answer key */
  akTitle:   { fontSize: 12, fontFamily: "Helvetica-Bold", marginBottom: 8 },
  akRow:     { flexDirection: "row", marginBottom: 6 },
  akNum:     { width: 20, fontFamily: "Helvetica-Bold", fontSize: 9.5 },
  akText:    { flex: 1, fontSize: 9.5, lineHeight: 1.45 },
});

function diffBg(d: string)   { return d === "Easy" ? "#dcfce7" : d === "Moderate" ? "#fef3c7" : "#fee2e2"; }
function diffFg(d: string)   { return d === "Easy" ? "#166534" : d === "Moderate" ? "#92400e" : "#991b1b"; }

export function PaperDocument({ paper }: { paper: Paper }) {
  const allQ = paper.sections.flatMap((s) => s.questions);

  return (
    <Document>
      <Page size="A4" style={S.page}>
        {/* ── Header ───────────────────────────────────── */}
        <Text style={S.schoolName}>{paper.schoolName}</Text>
        <Text style={S.subLine}>Subject: {paper.subject}</Text>
        <Text style={S.subLine}>Class: {paper.className}</Text>

        <View style={S.metaRow}>
          <Text>Time Allowed: {paper.timeAllowed}</Text>
          <Text>Maximum Marks: {paper.maxMarks}</Text>
        </View>

        <View style={S.divider} />
        <Text style={S.notice}>All questions are compulsory unless stated otherwise.</Text>

        {/* ── Student info ──────────────────────────────── */}
        <View style={S.infoRow}>
          <Text style={S.infoLabel}>Name:</Text>
          <View style={S.infoLine} />
        </View>
        <View style={S.infoRow}>
          <Text style={S.infoLabel}>Roll Number:</Text>
          <View style={S.infoLineShort} />
        </View>
        <View style={[S.infoRow, { marginBottom: 14 }]}>
          <Text>Class: </Text>
          <Text style={{ fontFamily: "Helvetica-Bold", marginRight: 18 }}>{paper.className}</Text>
          <Text style={{ marginRight: 8 }}>Section: </Text>
          <View style={S.infoLineXS} />
        </View>

        {/* ── Sections ──────────────────────────────────── */}
        {paper.sections.map((sec, si) => (
          <View key={si}>
            <Text style={S.sectionTitle}>{sec.title}</Text>
            {sec.instruction && <Text style={S.sectionInstruction}>{sec.instruction}</Text>}

            {sec.questions.map((q) => (
              <View key={q.number} style={S.qRow} wrap={false}>
                <Text style={S.qNum}>{q.number}.</Text>
                <View style={S.qBody}>
                  <Text style={S.qText}>{q.text}</Text>

                  {q.options && q.options.length > 0 && (
                    <View style={S.optGrid}>
                      {q.options.map((o, oi) => (
                        <Text key={oi} style={S.opt}>{o}</Text>
                      ))}
                    </View>
                  )}

                  <View style={S.qMeta}>
                    <Text style={[S.badge, { backgroundColor: diffBg(q.difficulty), color: diffFg(q.difficulty) }]}>
                      {q.difficulty}
                    </Text>
                    <Text style={S.marks}>[{q.marks} Mark{q.marks !== 1 ? "s" : ""}]</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        ))}

        <Text style={S.endLine}>— End of Question Paper —</Text>

        {/* ── Answer Key ────────────────────────────────── */}
        <View break>
          <Text style={S.akTitle}>Answer Key</Text>
          {allQ.map((q) =>
            q.answer ? (
              <View key={q.number} style={S.akRow}>
                <Text style={S.akNum}>{q.number}.</Text>
                <Text style={S.akText}>{q.answer}</Text>
              </View>
            ) : null
          )}
        </View>
      </Page>
    </Document>
  );
}
