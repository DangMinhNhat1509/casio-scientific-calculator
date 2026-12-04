"use client";

import { useCallback, useEffect, useState } from "react";
import BaseNWorkspace from "@/app/base-n-workspace";
import ComplexWorkspace from "@/app/complex-workspace";
import DistributionWorkspace from "@/app/distribution-workspace";
import EquationWorkspace from "@/app/equation-workspace";
import InequalityWorkspace from "@/app/inequality-workspace";
import MatrixWorkspace from "@/app/matrix-workspace";
import StatisticsWorkspace from "@/app/statistics-workspace";
import RatioWorkspace from "@/app/ratio-workspace";
import TableWorkspace from "@/app/table-workspace";
import VectorWorkspace from "@/app/vector-workspace";
import VerifyWorkspace from "@/app/verify-workspace";
import FunctionCalculations from "@/app/function-calculations";
import CoordinateConversionPanel from "@/app/coordinate-conversion-panel";
import SexagesimalConversionPanel from "@/app/sexagesimal-conversion-panel";
import ConstantsConversionsPanel from "@/app/constants-conversions-panel";
import CalcVariablePanel from "@/app/calc-variable-panel";
import RemainderDivisionPanel from "@/app/remainder-division-panel";
import SolvePanel from "@/app/solve-panel";
import SetupPanel from "@/app/setup-panel";
import { AngleUnit, formatResult } from "@/core/evaluate";
import { type CoordinateOperation } from "@/core/modes/coordinates";
import { calculateExpression } from "@/core/evaluator/calculate";
import { primeFactorization } from "@/core/prime-factorization";
import { toggleFractionDecimal } from ¶»§q«^