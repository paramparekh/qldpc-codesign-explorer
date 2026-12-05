import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from "react";

import type { CodeDetail } from "../api/codes";
import type { DecodeResult } from "../api/decoders";
import type { Experiment } from "../api/experiments";
import type { InjectionResult } from "../api/injections";
import type { ObservationResult } from "../api/observations";

export type ErrorModel = "manual_pauli" | "seeded_code_capacity";
export type ConfigurationPhase = "editing" | "confirmed";
export type ActiveStage =
  "configure" | "inject" | "observe" | "decode" | "results";
export type InjectionPhase = "draft" | "confirmed";
export type StoredInjection = InjectionResult & { phase: InjectionPhase };

export type ConfigurationState = {
  previousSetup?: ConfigurationState | null;
  codeId: string | null;
  code: CodeDetail | null;
  errorModel: ErrorModel;
  errorProbability: number;
  seed: number;
  phase: ConfigurationPhase;
  activeStage: ActiveStage;
  injection: StoredInjection | null;
  observation: ObservationResult | null;
  decoding: DecodeResult | null;
  decoderId: string;
  experiment: Experiment | null;
};

type ConfigurationAction =
  | { type: "select-code"; code: CodeDetail }
  | { type: "set-error-model"; errorModel: ErrorModel }
  | { type: "set-error-probability"; value: number }
  | { type: "set-seed"; value: number }
  | { type: "restore-setup" }
  | { type: "confirm" }
  | { type: "edit" }
  | { type: "open-configure" }
  | { type: "open-inject" }
  | { type: "set-injection"; result: InjectionResult; phase: InjectionPhase }
  | { type: "edit-injection" }
  | { type: "confirm-injection" }
  | { type: "open-observe" }
  | { type: "set-observation"; result: ObservationResult }
  | { type: "open-decode" }
  | { type: "set-decoding"; result: DecodeResult }
  | { type: "select-decoder"; decoderId: string }
  | {
      type: "inspect-error";
      result: InjectionResult;
      decoderId: string;
      probability: number;
    }
  | { type: "open-results" }
  | { type: "set-experiment"; experiment: Experiment | null };

const initialState: ConfigurationState = {
  codeId: null,
  code: null,
  errorModel: "manual_pauli",
  errorProbability: 0.05,
  seed: 1303,
  phase: "editing",
  activeStage: "configure",
  injection: null,
  observation: null,
  decoding: null,
  decoderId: "exact-css-min-weight-v1",
  experiment: null,
};

function updateConfiguration(
  state: ConfigurationState,
  changes: Partial<ConfigurationState>,
): ConfigurationState {
  return {
    ...state,
    ...changes,
    previousSetup: state.previousSetup ?? (state.phase === "confirmed" ? { ...state, previousSetup: null } : null),
    phase: "editing",
    activeStage: "configure",
    injection: null,
    observation: null,
    decoding: null,
    experiment: null,
  };
}

function reducer(
  state: ConfigurationState,
  action: ConfigurationAction,
): ConfigurationState {
  switch (action.type) {
    case "select-code":
      if (state.codeId === action.code.id)
        return { ...state, code: action.code };
      return updateConfiguration(state, {
        codeId: action.code.id,
        code: action.code,
      });
    case "set-error-model":
      return updateConfiguration(state, { errorModel: action.errorModel });
    case "set-error-probability":
      return updateConfiguration(state, { errorProbability: action.value });
    case "set-seed":
      return updateConfiguration(state, { seed: action.value });
    case "restore-setup":
      return state.previousSetup ? { ...state.previousSetup, previousSetup: null, activeStage: "configure" } : state;
    case "confirm":
      return state.codeId ? { ...state, phase: "confirmed", previousSetup: null } : state;
    case "edit":
      return {
        ...state,
        previousSetup: state.previousSetup ?? { ...state, previousSetup: null },
        phase: "editing",
        activeStage: "configure",
        injection: null,
        observation: null,
        decoding: null,
        experiment: null,
      };
    case "open-configure":
      return { ...state, activeStage: "configure" };
    case "open-inject":
      return state.phase === "confirmed" && state.code
        ? { ...state, activeStage: "inject" }
        : state;
    case "set-injection":
      return {
        ...state,
        injection: { ...action.result, phase: action.phase },
        observation: null,
        decoding: null,
        experiment: null,
      };
    case "edit-injection":
      return state.injection
        ? {
            ...state,
            injection: { ...state.injection, phase: "draft" },
            observation: null,
            decoding: null,
            experiment: null,
          }
        : state;
    case "confirm-injection":
      return state.injection
        ? { ...state, injection: { ...state.injection, phase: "confirmed" } }
        : state;
    case "open-observe":
      return state.injection?.phase === "confirmed"
        ? { ...state, activeStage: "observe" }
        : state;
    case "set-observation":
      return { ...state, observation: action.result, decoding: null };
    case "select-decoder":
      return { ...state, decoderId: action.decoderId, decoding: null };
    case "inspect-error":
      return {
        ...state,
        injection: { ...action.result, phase: "confirmed" },
        observation: null,
        decoding: null,
        decoderId: action.decoderId,
        errorProbability: action.probability,
        activeStage: "observe",
      };
    case "open-decode":
      return state.observation ? { ...state, activeStage: "decode" } : state;
    case "set-decoding":
      return { ...state, decoding: action.result };
    case "open-results":
      return state.decoding || state.experiment
        ? { ...state, activeStage: "results" }
        : state;
    case "set-experiment":
      return { ...state, experiment: action.experiment };
  }
}

type ConfigurationContextValue = {
  state: ConfigurationState;
  dispatch: Dispatch<ConfigurationAction>;
};

const ConfigurationContext = createContext<ConfigurationContextValue | null>(
  null,
);

export function ConfigurationProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return (
    <ConfigurationContext.Provider value={value}>
      {children}
    </ConfigurationContext.Provider>
  );
}

export function useConfiguration() {
  const context = useContext(ConfigurationContext);
  if (!context)
    throw new Error(
      "useConfiguration must be used inside ConfigurationProvider.",
    );
  return context;
}
