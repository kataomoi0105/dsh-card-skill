> dsh 版改动：文件开头加了一段说明（dsh 没有 TW 的扫描脚本，规则编号、严重度、处置分类改作人工审查记录的写法）；正文无改动（原文：upstream/sillytavern-rolecard-security/references/security-findings-contract.md）

> 用法说明：dsh 里没有 `audit-rolecard-security.mjs` 这类扫描脚本。下面的 JSON 报告格式和 `TWSEC-*` 规则编号，可当作人工审查时的记录模板；严重度（high / medium / low）和处置分类（confirmed / not-reachable / mitigated / false-positive / pending-runtime）照常适用。

# Security findings contract

## Report shape

Use schema version 1:

```json
{
  "schemaVersion": 1,
  "target": "relative or user-supplied target",
  "filesScanned": 0,
  "findings": [
    {
      "ruleId": "TWSEC-DOM-001",
      "severity": "high",
      "file": "relative/path.js",
      "line": 10,
      "column": 3,
      "message": "Untrusted HTML may reach innerHTML"
    }
  ],
  "summary": {
    "high": 0,
    "medium": 0,
    "low": 0,
    "byRule": {}
  }
}
```

Never add a captured credential value, full token, cookie, private URL, browser
storage value, or long code excerpt. A file and line are enough for review.

Valid JSON is traversed as inert data. Scan decoded string values, including escaped script/HTML content, and flag non-empty string values under credential-shaped keys. A finding inside JSON adds `jsonPath`; its `line` and `column` refer to the original JSON source, including the original escape location. No embedded code is executed. Malformed-JSON reports redact parser excerpts because parser messages may contain private values. A valid JSON container is not a security exemption; these pattern findings still need reachability review.

## Severity

- `high`: dynamic execution, credential-shaped literal, executable remote loader, or
  a direct high-impact sink without an evident inert-data boundary.
- `medium`: HTML insertion, wildcard messaging, sandbox relaxation, or suspicious
  regex shape requiring reachability review.
- `low`: version-sensitive, incomplete, or defense-in-depth condition with no proven
  untrusted path.

## Baseline comparison

Compare counts by `ruleId`. A current count greater than the approved baseline is a
regression. A reduced count does not prove the remaining instances are safe. Baseline
files are evidence snapshots, not suppression lists.

## Disposition

Use one disposition per finding: `confirmed`, `not-reachable`, `mitigated`,
`false-positive`, or `pending-runtime`. Record concise evidence and the verification
owner. Only a reviewed disposition may unblock a high finding.
