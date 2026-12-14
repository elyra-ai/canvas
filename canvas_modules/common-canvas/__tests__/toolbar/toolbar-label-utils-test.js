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
import { getAriaLabelString } from "../../src/toolbar/toolbar-label-utils.js";

describe("getAriaLabelString", () => {
	const intl = { formatMessage: jest.fn((descriptor) => "translated " + descriptor.id) };

	it("returns a string label unchanged", () => {
		expect(getAriaLabelString("Overflow", intl)).toBe("Overflow");
	});

	it("uses intl.formatMessage for a FormattedMessage element", () => {
		const label = <FormattedMessage id="toolbar.overflowMenu" defaultMessage="More" values={{ a: 1 }} />;
		expect(getAriaLabelString(label, intl)).toBe("translated toolbar.overflowMenu");
		expect(intl.formatMessage).toHaveBeenCalledWith({ id: "toolbar.overflowMenu", defaultMessage: "More" }, { a: 1 });
	});

	it("falls back to defaultMessage when intl is not available", () => {
		const label = <FormattedMessage id="toolbar.overflowMenu" defaultMessage="More" />;
		expect(getAriaLabelString(label, null)).toBe("More");
	});

	it("returns null for other values", () => {
		expect(getAriaLabelString(null, intl)).toBeNull();
		expect(getAriaLabelString(<div />, intl)).toBeNull();
		expect(getAriaLabelString({}, intl)).toBeNull();
	});
});
