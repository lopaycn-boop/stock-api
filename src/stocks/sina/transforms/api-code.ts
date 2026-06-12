import {
  SINA_HK,
  SINA_SH,
  SINA_SZ,
  SINA_US,
} from "../../../stocks/sina/utils/constant";
import { ERROR_API_CODE } from "../../../utils/constant";
import { commonPrefixes, createCodeMapper } from "../../shared/code-mapper";

const SinaApiCodeTransform = createCodeMapper({
  inputPrefixes: {
    SZ: SINA_SZ,
    SH: SINA_SH,
    HK: SINA_HK,
    US: SINA_US,
  },
  outputPrefixes: commonPrefixes,
  unknownError: ERROR_API_CODE,
  formatOutputCode(market, code) {
    return market === "US" ? code.toLowerCase() : code;
  },
});

export default SinaApiCodeTransform;
