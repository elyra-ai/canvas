/*
 * Copyright 2026 Elyra Authors
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import React from "react";
import { FormattedMessage } from "react-intl";

// Returns a plain string suitable for use in an aria-label attribute.
// A label may be provided as a react-intl <FormattedMessage> element. Passing
// an element to aria-label results in "[object Object]" so, for a
// <FormattedMessage>, we use intl.formatMessage() to get the string. If intl
// is not available we fall back to the element's defaultMessage. Returns
// null if no string can be derived so the aria-label is omitted.
export function getAriaLabelString(label, intl) {
	if (typeof label === "string") {
		return label;
	}
	if (React.isValidElement(label) && label.type === FormattedMessage) {
		const { id, defaultMessage, values } = label.props;
		if (intl && id) {
			return intl.formatMessage({ id, defaultMessage }, values);
		}
		if (typeof defaultMessage === "string") {
			return defaultMessage;
		}
	}
	return null;
}
