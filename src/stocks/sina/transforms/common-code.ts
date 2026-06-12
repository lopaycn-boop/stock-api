import {
  SINA_HK,
  SINA_SH,
  SINA_SZ,
  SINA_US,
} from "../../../stocks/sina/utils/constant";
import { ERROR_COMMON_CODE } from "../../../utils/constant";
import { commonPrefixes, createCodeMapper } from "../../shared/code-mapper";

const SinaCommonCodeTransform = createCodeMapper({
  inputPrefixes: commonPrefixes,
  outputPrefixes: {
    SZ: SINA_SZ,
    SH: SINA_SH,
    HK: SINA_HK,
    US: SINA_US,
  },
  unknownError: ERROR_COMMON_CODE,
  formatOutputCode(market, code) {
    return market === "US" ? code.toLowerCase() : code;
  },
});

export default SinaCommonCodeTransform;
