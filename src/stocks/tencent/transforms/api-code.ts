import {
  TENCENT_HK,
  TENCENT_SH,
  TENCENT_SZ,
  TENCENT_US,
} from "../../../stocks/tencent/utils/constant";
import { ERROR_API_CODE } from "../../../utils/constant";
import { commonPrefixes, createCodeMapper } from "../../shared/code-mapper";

const TencentApiCodeTransform = createCodeMapper({
  inputPrefixes: {
    SZ: TENCENT_SZ,
    SH: TENCENT_SH,
    HK: TENCENT_HK,
    US: TENCENT_US,
  },
  outputPrefixes: commonPrefixes,
  unknownError: ERROR_API_CODE,
});

export default TencentApiCodeTransform;
