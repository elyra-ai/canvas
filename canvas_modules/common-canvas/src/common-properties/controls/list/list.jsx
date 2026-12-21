/*
 * Copyright 2017-2026 Elyra Authors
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
import PropTypes from "prop-types";
import { connect } from "react-redux";
import NumberfieldControl from "./../numberfield";
import TextfieldControl from "./../textfield";
import AbstractTable from "./../abstract-table.jsx";
import FlexibleTable from "./../../components/flexible-table";
import EmptyTable from "../../components/empty-table/empty-table.jsx";
import TableToolbar from "./../../components/table-toolbar";
import ValidationMessage from "./../../components/validation-message";
import { formatMessage } from "./../../util/property-utils";
import { getDataId } from "./../../util/control-utils";
import { MESSAGE_KEYS, STATES } from "./../../constants/constants.js";
import { Type } from "./../../constants/form-constants.js";
import { isEmpty } from "lodash";
import classNames from "classnames";

const NUMBER_TYPES = [Type.INTEGER, Type.DOUBLE, Type.LONG];
class ListControl extends AbstractTable {
	constructor(props) {
		super(props);
		this.addRow = this.addRow.bind(this);
		this.reactIntl = props.controller.getReactIntl();
	}

	addRow() {
		const controlPropType = this.props.controller.getControlPropType(this.props.propertyId);
		const newRow = NUMBER_TYPES.indexOf(controlPropType) > -1 ? null : "";

		// Handle case where no currentValue or default is defined.
		let currentValue = this.props.controller.getPropertyValue(this.props.propertyId);
		if (typeof currentValue === "undefined") {
			currentValue = [];
		}

		const rows = currentValue.concat([newRow]);
		this.setCurrentControlValueSelected(rows);
	}

	makeCell(control, propertyId, controlPropType, listHeader) {
		if (NUMBER_TYPES.indexOf(controlPropType) > -1) {
			return (<div className="properties-table-cell-control">
				<NumberfieldControl
					control={control}
					propertyId={propertyId}
					controller={this.props.controller}
					controlItem={listHeader}
					tableControl
					readOnly={this.props.readOnly}
				/>
			</div>);
		}
		return (<div className="properties-table-cell-control">
			<TextfieldControl
				control={control}
				propertyId={propertyId}
				controller={this.props.controller}
				controlItem={listHeader}
				tableControl
				readOnly={this.props.readOnly}
			/>
		</div>);
	}

	makeRows(controlValue, tableState, tableHeaders) {
		const rows = [];
		if (controlValue) {
			for (var rowIndex = 0; rowIndex < controlValue.length; rowIndex++) {
				const columns = [];

				let propertyId = { name: this.props.control.name, row: rowIndex };
				// If props propertyId name is different, then this list is in a structure
				if (this.props.propertyId.name !== propertyId.name) {
					const parentPropertyId = Object.assign({}, this.props.propertyId);
					propertyId = this.props.controller.setChildPropertyId(parentPropertyId, { name: this.props.control.name, row: rowIndex });
				}

				const controlPropType = this.props.controller.getControlPropType(propertyId);
				// Assuming list control has only 2 columns
				const listHeader = (typeof tableHeaders === "undefined" || tableHeaders.length === 0) ? "" : tableHeaders[0].label;
				// Label the cell input with the column header so it has an accessible name
				const control = { label: { text: listHeader } };
				const cellContent = this.makeCell(control, propertyId, controlPropType, listHeader);
				columns.push({
					key: rowIndex + "-0-value",
					column: "value",
					content: cellContent
				});
				rows.push({
					key: rowIndex,
					onClickCallback: this.handleRowClick.bind(this, rowIndex, false),
					columns: columns,
					className: "list-table-row"
				});
			}
		}
		return rows;
	}

	makeHeader() {
		const headers = [];
		headers.push({
			"key": "value",
			"label": formatMessage(this.reactIntl, MESSAGE_KEYS.LIST_TABLE_LABEL),
			"description": (null) });
		return headers;
	}

	makeTableToolbar(tableLabel) {
		if (this.props.addRemoveRows || this.props.control?.moveableRows) {
			return (
				<TableToolbar
					controller={this.props.controller}
					propertyId={this.props.propertyId}
					selectedRows={this.props.selectedRows}
					tableState={this.props.state}
					tableLabel={tableLabel}
					addRemoveRows={this.props.addRemoveRows}
					moveableRows={this.props.control?.moveableRows}
					removeSelectedRows={this.removeSelected}
					setScrollToRow={this.setScrollToRow}
					setCurrentControlValueSelected={this.setCurrentControlValueSelected}
					isReadonlyTable={false}
					isSingleSelectTable={false}
					smallFlyout={this.props.rightFlyout && this.props.controller.getEditorSize() === "small"}
					containingDivId={getDataId(this.props.propertyId)}
				/>
			);
		}
		return null;
	}

	render() {
		const hidden = this.props.state === STATES.HIDDEN;
		if (hidden) {
			return null; // Do not render hidden controls
		}
		const headers = this.makeHeader();

		const tableButtonConfig = {
			addButtonLabel: formatMessage(this.props.controller.getReactIntl(),
				MESSAGE_KEYS.STRUCTURELISTEDITOR_ADDBUTTON_LABEL),
			addButtonFunction: this.addRow
		};

		const rows = this.makeRows(this.props.value, this.props.state, headers);
		const tableLabel = this.props.control?.label?.text || "";
		const tableToolbar = this.makeTableToolbar(tableLabel);
		const topRightPanel = (this.props.selectedRows.length > 0 && tableToolbar) ? tableToolbar : this.makeAddButtonPanel(this.props.state, tableButtonConfig);
		let rowToScrollTo;
		if (Number.isInteger(this.scrollToRow) && rows.length > this.scrollToRow) {
			rowToScrollTo = this.scrollToRow;
			delete this.scrollToRow;
		}
		const tableClassName = classNames("properties-list-table", { "disabled": this.props.state === STATES.DISABLED });

		const table =	(
			<FlexibleTable
				enableTanstackTable={this.props.controller.getPropertiesConfig().enableTanstackTable}
				cspNonce={this.props.controller.getPropertiesConfig().cspNonce}
				columns={headers}
				data={rows}
				scrollToRow={rowToScrollTo}
				topRightPanel={topRightPanel}
				scrollKey={this.props.control.name}
				tableState={this.props.state}
				messageInfo={this.props.messageInfo}
				rows={this.props.control.rows}
				tableLabel={tableLabel}
				selectedRows={this.props.selectedRows}
				rowSelection={this.props.control.rowSelection}
				updateRowSelections={this.updateRowSelections}
				light={this.props.controller.getLight() && this.props.control.light}
				emptyTablePlaceholder={this.props.control.additionalText}
				readOnly={this.props.readOnly}
			/>);

		const tableContainer = (<div>
			<div className={tableClassName}>
				{table}
			</div>
			<ValidationMessage state={this.props.state} messageInfo={this.props.messageInfo} />
		</div>);

		return (
			<div data-id={getDataId(this.props.propertyId)} id={getDataId(this.props.propertyId)} className="properties-list-control" >
				{this.props.controlItem}
				{
					isEmpty(this.props.value) && this.props.addRemoveRows
						? (
							<EmptyTable
								control={this.props.control}
								controller={this.props.controller}
								emptyTableButtonLabel={tableButtonConfig.addButtonLabel}
								emptyTableButtonClickHandler={this.addRow}
								disabled={this.props.state === STATES.DISABLED}
							/>)
						: tableContainer
				}
			</div>
		);
	}
}

ListControl.propTypes = {
	control: PropTypes.object.isRequired,
	propertyId: PropTypes.object.isRequired,
	controller: PropTypes.object.isRequired,
	controlItem: PropTypes.element.isRequired,
	rightFlyout: PropTypes.bool,
	selectedRows: PropTypes.array, // set by redux
	state: PropTypes.string, // pass in by redux
	value: PropTypes.array, // pass in by redux
	messageInfo: PropTypes.object, // pass in by redux
	addRemoveRows: PropTypes.bool, // set by redux
	tableButtons: PropTypes.object, // set in by redux
	readOnly: PropTypes.bool
};

const mapStateToProps = (state, ownProps) => ({
	value: ownProps.controller.getPropertyValue(ownProps.propertyId),
	state: ownProps.controller.getControlState(ownProps.propertyId),
	messageInfo: ownProps.controller.getErrorMessage(ownProps.propertyId),
	selectedRows: ownProps.controller.getSelectedRows(ownProps.propertyId),
	addRemoveRows: ownProps.controller.getAddRemoveRows(ownProps.propertyId),
	tableButtons: ownProps.controller.getTableButtons(ownProps.propertyId)
});

export default connect(mapStateToProps)(ListControl);
