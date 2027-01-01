'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "th-vat-wht",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "B"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "TH",
    "jurisdiction": "TH-National",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2027-09-30",
    "reviewDue": "2027-09-01",
    "authority": "The Revenue Department of Thailand · Royal Decree No. 807",
    "officialUrl": "https://www.rd.go.th/english/6043.html",
    "checkedAt": "2027-01-01",
    "timeZone": "Asia/Bangkok",
    "sources": [
      "Revenue Code & Royal Decree No. 807 (7% VAT extended 2026-10-01 to 2027-09-30, published 2026-08-23; prior period under Royal Decree No. 799; THB 1.8M registration threshold)",
      "The Revenue Department (RD) Value Added Tax: https://www.rd.go.th/english/6043.html",
      "The Revenue Department (RD) Withholding Tax (PND 3 / PND 53, 1%/2%/3%/5% on pre-VAT base): https://www.rd.go.th/english/6044.html"
    ],
    "exclusions": [
      "Excludes VAT-exempt goods/services, cross-border reverse-charge VAT (P.P.36), and international P.N.D.54 withholding tax"
    ],
    "assumptions": [
      "Single-invoice estimate with domestic WHT always computed on the pre-VAT base; juristic payers generally withhold on payments >= THB 1,000"
    ]
  },
  "ruleSets": [
    {
      "id": "th-2026-rd807",
      "from": "2026-01-01",
      "toExclusive": "2027-10-01",
      "paramsRef": "th2026"
    }
  ],
  "format": {
    "currency": "THB",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "amount",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "10000.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "inputMode",
      "type": "enum",
      "options": [
        "excl",
        "incl",
        "net"
      ],
      "default": "excl",
      "privacy": "public",
      "required": true
    },
    {
      "id": "vatEnabled",
      "type": "boolean",
      "default": true,
      "privacy": "public",
      "required": true
    },
    {
      "id": "whtKey",
      "type": "enum",
      "options": [
        "services",
        "rent",
        "ads",
        "transport",
        "none"
      ],
      "default": "services",
      "privacy": "public",
      "required": true
    },
    {
      "id": "rounding",
      "type": "enum",
      "options": [
        "satang",
        "int"
      ],
      "default": "satang",
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "default-10k-services",
      "kind": "synthetic",
      "values": {
        "amount": "10000.00",
        "inputMode": "excl",
        "vatEnabled": true,
        "whtKey": "services",
        "rounding": "satang"
      }
    },
    {
      "id": "incl-107k-services",
      "kind": "synthetic",
      "values": {
        "amount": "107000.00",
        "inputMode": "incl",
        "vatEnabled": true,
        "whtKey": "services",
        "rounding": "satang"
      }
    }
  ],
  "params": {
    "th2026": {
      "vatRatePct": "7",
      "whtRatesPct": {
        "services": {
          "pct": "3"
        },
        "rent": {
          "pct": "5"
        },
        "ads": {
          "pct": "2"
        },
        "transport": {
          "pct": "1"
        },
        "none": {
          "pct": "0"
        }
      },
      "maxAmountMinor": "10000000000",
      "solverMaxUnits": "11000000000"
    }
  },
  "nodes": [
    {
      "id": "checkedAmountMinor",
      "op": "round.clamp",
      "args": [
        "$in.amount"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAmountMinor"
    },
    {
      "id": "isIntRounding",
      "op": "logic.eq",
      "args": [
        "$in.rounding",
        {
          "literal": "int"
        }
      ]
    },
    {
      "id": "unitScale",
      "op": "logic.if",
      "args": [
        "$n.isIntRounding",
        {
          "int": "100"
        },
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "targetUnits",
      "op": "math.divRound",
      "args": [
        "$n.checkedAmountMinor",
        "$n.unitScale"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "vatPct",
      "op": "logic.if",
      "args": [
        "$in.vatEnabled",
        "$p.vatRatePct",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "vatGrossDiv",
      "op": "math.add",
      "args": [
        {
          "int": "100"
        },
        "$n.vatPct"
      ]
    },
    {
      "id": "whtPct",
      "op": "lookup.exact",
      "args": [
        "$p.whtRatesPct",
        "$in.whtKey"
      ],
      "field": "pct"
    },
    {
      "id": "isInclMode",
      "op": "logic.eq",
      "args": [
        "$in.inputMode",
        {
          "literal": "incl"
        }
      ]
    },
    {
      "id": "isNetMode",
      "op": "logic.eq",
      "args": [
        "$in.inputMode",
        {
          "literal": "net"
        }
      ]
    },
    {
      "id": "baseUnitsIncl",
      "op": "math.mulDivRound",
      "args": [
        "$n.targetUnits",
        {
          "int": "100"
        },
        "$n.vatGrossDiv"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "baseUnitsNet",
      "op": "solve.monotoneLinear",
      "args": [
        "$n.targetUnits"
      ],
      "domainMin": {
        "int": "0"
      },
      "domainMax": "$p.solverMaxUnits",
      "unit": 1,
      "targetMode": "nearest-prefer-above",
      "maxIterations": 64,
      "terms": [
        {
          "num": "$n.vatPct",
          "den": {
            "int": "100"
          },
          "sign": "+",
          "rounding": "HALF_UP"
        },
        {
          "num": "$n.whtPct",
          "den": {
            "int": "100"
          },
          "sign": "-",
          "rounding": "HALF_UP"
        }
      ]
    },
    {
      "id": "baseUnitsAfterNet",
      "op": "logic.if",
      "args": [
        "$n.isNetMode",
        "$n.baseUnitsNet",
        "$n.targetUnits"
      ]
    },
    {
      "id": "baseUnits",
      "op": "logic.if",
      "args": [
        "$n.isInclMode",
        "$n.baseUnitsIncl",
        "$n.baseUnitsAfterNet"
      ]
    },
    {
      "id": "vatUnitsExclOrNet",
      "op": "math.mulDivRound",
      "args": [
        "$n.baseUnits",
        "$n.vatPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "vatUnitsIncl",
      "op": "math.sub",
      "args": [
        "$n.targetUnits",
        "$n.baseUnitsIncl"
      ]
    },
    {
      "id": "vatUnits",
      "op": "logic.if",
      "args": [
        "$n.isInclMode",
        "$n.vatUnitsIncl",
        "$n.vatUnitsExclOrNet"
      ]
    },
    {
      "id": "whtUnits",
      "op": "math.mulDivRound",
      "args": [
        "$n.baseUnits",
        "$n.whtPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "invoiceTotalUnits",
      "op": "math.add",
      "args": [
        "$n.baseUnits",
        "$n.vatUnits"
      ]
    },
    {
      "id": "netPayableUnits",
      "op": "math.sub",
      "args": [
        "$n.invoiceTotalUnits",
        "$n.whtUnits"
      ]
    },
    {
      "id": "netOfBaseUnits",
      "op": "math.sub",
      "args": [
        "$n.baseUnits",
        "$n.whtUnits"
      ]
    },
    {
      "id": "baseMinor",
      "op": "math.mul",
      "args": [
        "$n.baseUnits",
        "$n.unitScale"
      ]
    },
    {
      "id": "vatMinor",
      "op": "math.mul",
      "args": [
        "$n.vatUnits",
        "$n.unitScale"
      ]
    },
    {
      "id": "invoiceTotalMinor",
      "op": "math.mul",
      "args": [
        "$n.invoiceTotalUnits",
        "$n.unitScale"
      ]
    },
    {
      "id": "whtMinor",
      "op": "math.mul",
      "args": [
        "$n.whtUnits",
        "$n.unitScale"
      ]
    },
    {
      "id": "netPayableMinor",
      "op": "math.mul",
      "args": [
        "$n.netPayableUnits",
        "$n.unitScale"
      ]
    },
    {
      "id": "netOfBaseMinor",
      "op": "math.mul",
      "args": [
        "$n.netOfBaseUnits",
        "$n.unitScale"
      ]
    },
    {
      "id": "differenceMinor",
      "op": "math.sub",
      "args": [
        "$n.netPayableMinor",
        "$n.checkedAmountMinor"
      ]
    }
  ],
  "outputs": [
    {
      "id": "netPayableMinor",
      "ref": "$n.netPayableMinor",
      "type": "money"
    },
    {
      "id": "baseMinor",
      "ref": "$n.baseMinor",
      "type": "money"
    },
    {
      "id": "vatMinor",
      "ref": "$n.vatMinor",
      "type": "money"
    },
    {
      "id": "invoiceTotalMinor",
      "ref": "$n.invoiceTotalMinor",
      "type": "money"
    },
    {
      "id": "whtMinor",
      "ref": "$n.whtMinor",
      "type": "money"
    },
    {
      "id": "netOfBaseMinor",
      "ref": "$n.netOfBaseMinor",
      "type": "money"
    },
    {
      "id": "differenceMinor",
      "ref": "$n.differenceMinor",
      "type": "money"
    },
    {
      "id": "vatPct",
      "ref": "$n.vatPct",
      "type": "integer"
    },
    {
      "id": "whtPct",
      "ref": "$n.whtPct",
      "type": "integer"
    },
    {
      "id": "baseUnits",
      "ref": "$n.baseUnits",
      "type": "integer"
    },
    {
      "id": "netPayableUnits",
      "ref": "$n.netPayableUnits",
      "type": "integer"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "netPayableMinor",
          "invoiceTotalMinor"
        ]
      },
      {
        "type": "chart"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "input",
      "result",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "TH-LS1-EXCL-100K-SERVICES-3",
      "TH-LS2-EXCL-100K-RENT-5",
      "TH-LS3-EXCL-100K-TRANSPORT-1",
      "TH-LS4-EXCL-100K-ADS-2",
      "TH-LS5-INCL-107K-SERVICES-3",
      "TH-NET-GAP-008-SATANG",
      "TH-NET-TIE-022-SATANG",
      "TH-INT-ROUNDING-10055-4"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field",
      "inverse"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
