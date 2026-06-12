import {
  TENCENT_HK,
  TENCENT_SH,
  TENCENT_SZ,
  TENCENT_US,
} from "../../../stocks/tencent/utils/constant";
import { ERROR_COMMON_CODE } from "../../../utils/constant";
import { commonPrefixes, createCodeMapper } from "../../shared/code-mapper";

const TencentCommonCodeTransform = createCodeMapper({
  inputPrefixes: commonPrefixes,
  outputPrefixes: {
    SZ: TENCENT_SZ,
    SH: TENCENT_SH,
    HK: TENCENT_HK,
    US: TENCENT_US,
  },
  unknownError: ERROR_COMMON_CODE,
  formatOutputCode(market, code) {
    return market === "HK" || market === "US" ? code.toUpperCase() : code;
  },
});

export default TencentCommonCodeTransform;
