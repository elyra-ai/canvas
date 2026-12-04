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
/* eslint complexity: ["error", 40] */
/* eslint max-len: ["error", 200] */
/* eslint max-depth: ["error", 5] */
/* eslint no-alert: "off" */
/* eslint react/sort-comp: "off" */

import React from "react";
import Isvg from "react-inlinesvg";
import JavascriptFileDownload from "js-file-download";
import { FormattedMessage, IntlProvider } from "react-intl";
import { forIn, get, has, isEmpty, isEqual } from "lodash";
import classNames from "classnames";
import { v4 as uuid4 } from "uuid";
import { Password, Code, WarningFilled, ErrorFilled } from "@carbon/icons-react";

import { jsPDF } from "jspdf";
import * as htmlToImage from "html-to-image";

import { getMessages } from "../intl/intl-utils";
import HarnessBundles from "../intl/locales";
import CommandActionsBundles from "@elyra/canvas/locales/command-actions/locales";
import CommonCanvasBundles from "@elyra/canvas/locales/common-canvas/locales";
import CommonPropsBundles from "@elyra/canvas/locales/common-properties/locales";
import PaletteBundles from "@elyra/canvas/locales/palette/locales";
import ToolbarBundles from "@elyra/canvas/locales/toolbar/locales";

import { CommonCanvas, CanvasController, CommonProperties, ColorPicker, Toolbar } from "common-canvas"; // eslint-disable-line import/no-unresolved

import FlowsCanvas from "./components/custom-canvases/flows/flows-canvas";
import TablesCanvas from "./components/custom-canvases/tables/tables-canvas";
import StagesCanvas from "./components/custom-canvases/stages/stages-canvas";
import StagesCardNodeCanvas from "./components/custom-canvases/stages-card-node/stages-card-node-canvas";
import PromptCanvas from "./components/custom-canvases/prompt/prompt-canvas";
import LogicCanvas from "./components/custom-canvases/logic/logic-canvas";
import LinkTypesCanvas from "./components/custom-canvases/link-types/link-types-canvas";
import ReadOnlyCanvas from "./components/custom-canvases/read-only/read-only-canvas";
import ProgressCanvas from "./components/custom-canvases/progress/progress-canvas";
import ExplainCanvas from "./components/custom-canvases/explain/explain-canvas";
import Explain2Canvas from "./components/custom-canvases/explain2/explain2-canvas";
import StreamsCanvas from "./components/custom-canvases/streams/streams-canvas";
import JsxIconsCanvas from "./components/custom-canvases/jsx-icons/jsx-icons-canvas";
import AllPortsCanvas from "./components/custom-canvases/all-ports/all-ports-canvas";
import ParallaxCanvas from "./components/custom-canvases/parallax/parallax-canvas";
import NetworkCanvas from "./components/custom-canvases/network/network-canvas";
import WysiwygCommentsCanvas from "./components/custom-canvases/wysiwyg-comments/wysiwyg-comments-canvas";
import ReactNodesDraggableCanvas from "./components/custom-canvases/react-nodes-draggable/react-nodes-draggable-canvas.jsx";
import ReactNodesCarbonCanvas from "./components/custom-canvases/react-nodes-carbon/react-nodes-carbon-canvas";
import ReactNodesMappingCanvas from "./components/custom-canvases/react-nodes-mapping/react-nodes-mapping-canvas";
import ExternalCanvas from "./components/custom-canvases/external/external-canvas";

import Breadcrumbs from "./components/breadcrumbs.jsx";
import Console from "./components/console/console.jsx";
import SidePanel from "./components/sidepanel/sidepanel.jsx";

import CustomSliderPanel from "./components/custom-panels/CustomSliderPanel";
import CustomTogglePanel, { CustomTogglePanel2 } from "./components/custom-panels/CustomTogglePanel";
import CustomButtonPanel from "./components/custom-panels/CustomButtonPanel";
import CustomDatasetsPanel from "./components/custom-panels/CustomDatasetsPanel";
import EMMeansPanel from "./components/custom-panels/EMMeansPanel";
import CustomToggleControl from "./components/custom-controls/CustomToggleControl";
import CustomTableControl from "./components/custom-controls/CustomTableControl";
import CustomFlexibleTableControl from "./components/custom-controls/CustomFlexibleTableControl";
import CustomEmmeansDroplist from "./components/custom-controls/CustomEmmeansDroplist";
import FixedEffectsPanel from "./components/custom-panels/FixedEffectsPanel";
import RandomEffectsPanel from "./components/custom-panels/RandomEffectsPanel";
import AddtlCmptsTest from "./components/custom-components/AddtlCmptsTest";
import CustomSubjectsPanel from "./components/custom-panels/CustomSubjectsPanel";
import CustomOverflowAction from "./components/custom-actions/CustomOverflowAction.js";
import NotificationsPanelWrapper from "./components/carbon-notifications-panel/carbon-notifications-panel-wrapper.jsx";

import * as CustomOpMax from "./custom/condition-ops/customMax";
import * as CustomNonEmptyListLessThan from "./custom/condition-ops/customNonEmptyListLessThan";
import * as CustomOpSyntaxCheck from "./custom/condition-ops/customSyntaxCheck";
import * as CustomOpFilterKeys from "./custom/condition-ops/customFilterKeys";
import * as CustomOpFilterDuplicates from "./custom/condition-ops/customFilterDuplicates";
import * as CustomRequiredColumn from "./custom/condition-ops/customRequiredColumn";
import * as CustomTableUniqueValue from "./custom/condition-ops/customTableUniqueValue";

import BlankCanvasImage from "../../assets/images/blank_canvas.svg";

import AppSettingsPanel from "./app-x-settings-panel.jsx";

// Uncomment these and associated code to automatically display a flow and palette.
// import allTypesCanvas from "test-resources/shared/pipeline-flows/allTypesCanvas.json";

import { Add, AddAlt, SubtractAlt, Api_1 as Api, Chat, ChatOff, ColorPalette, DocumentImport, Download, Edit, FlowData, GuiManagement,
	Help, OpenPanelFilledBottom, Play, Scale, Settings, SelectWindow,
	StopFilledAlt, Subtract, TextScale, TouchInteraction, Notification as NotificationIcon, Save, Launch, Restart } from "@carbon/react/icons";

import { FeatureFlags, InlineLoading, Checkbox, Button, OverflowMenu, OverflowMenuItem, Toggle } from "@carbon/react";

import {
	SIDE_PANEL_CANVAS,
	SIDE_PANEL_MODAL,
	SIDE_PANEL_API,
	CHOOSE_FROM_LOCATION,
	EXAMPLE_APP_NONE,
	EXAMPLE_APP_FLOWS,
	EXAMPLE_APP_STAGES,
	EXAMPLE_APP_STAGES_CARD_NODE,
	EXAMPLE_APP_PROMPT,
	EXAMPLE_APP_EXPLAIN,
	EXAMPLE_APP_EXPLAIN2,
	EXAMPLE_APP_STREAMS,
	EXAMPLE_APP_TABLES,
	EXAMPLE_APP_LOGIC,
	EXAMPLE_APP_LINK_TYPES,
	EXAMPLE_APP_READ_ONLY,
	EXAMPLE_APP_PROGRESS,
	EXAMPLE_APP_JSX_ICONS,
	EXAMPLE_APP_ALL_PORTS,
	EXAMPLE_APP_PARALLAX,
	EXAMPLE_APP_NETWORK,
	EXAMPLE_APP_WYSIWYG,
	EXAMPLE_APP_REACT_NODES_DRAGGABLE,
	EXAMPLE_APP_REACT_NODES_CARBON,
	EXAMPLE_APP_REACT_NODES_MAPPING,
	EXAMPLE_APP_EXTERNAL,
	CUSTOM,
	PROPERTIES_FLYOUT,
	INPUT_PORT,
	OUTPUT_PORT,
	NOTIFICATION_MESSAGE_TYPE,
	PARAM_DEFS,
	PRIMARY,
	TOOLBAR_TYPE_DEFAULT,
	TOOLBAR_TYPE_STANDARD_ACTIONS,
	TOOLBAR_TYPE_SUB_AREAS,
	TOOLBAR_TYPE_SINGLE_BAR,
	TOOLBAR_TYPE_CUSTOMIZE_AUTO,
	TOOLBAR_TYPE_BEFORE_AFTER,
	TOOLBAR_TYPE_CUSTOM_RIGHT_SIDE,
	TOOLBAR_TYPE_CARBON_BUTTONS,
	TOOLBAR_TYPE_CUSTOM_ACTIONS,
	TOOLBAR_TYPE_OVERRIDE_AUTO_ENABLE_DISABLE,
	CATEGORY_VIEW_ACCORDIONS,
	ELK_STRATEGY_INTERACTIVE
} from "./constants/harness-constants.js";

import {
	NODE_FORMAT_VERTICAL,
	INTERACTION_MOUSE,
	SNAP_TO_GRID_NONE,
	DISPLAY_GRID_NONE,
	SAVE_ZOOM_NONE,
	STATE_TAG_NONE,
	LINK_TYPE_CURVE,
	LINK_DIR_LEFT_RIGHT,
	LINK_METHOD_PORTS,
	LINK_SELECTION_NONE,
	ASSOC_STRAIGHT,
	IMAGE_DISPLAY_SVG_INLINE,
	UNDERLAY_NONE,
	PALETTE_LAYOUT_FLYOUT,
	TOOLBAR_LAYOUT_TOP,
	LAYOUT_LIBRARY_DAGRE
} from "@elyra/canvas/src/common-canvas/constants/canvas-constants.js";

import EXTERNAL_SUB_FLOW_CANVAS_1 from "test-resources/shared/pipeline-flows/externalSubFlowCanvas1.json";
import EXTERNAL_SUB_FLOW_CANVAS_2 from "test-resources/shared/pipeline-flows/externalSubFlowCanvas2.json";

import FormsService from "./services/FormsService";

import ExpressionInfo from "./constants/json/functionlist.json";


class App extends React.Component {
	constructor(props) {
		super(props);
		this.state = {
			breadcrumbsDef: [],
			consoleout: [],
			consoleOpened: false,
			contextMenuInfo: {},
			openSidepanelCanvas: false,
			openSidepanelProperties: false,
			openSidepanelAPI: false,

			// Twisty panel state
			twistyLabelText: "",
			twistyLabelIcon: "none",

			// Notifications state
			carbonNotifications: [
				{
					id: "1",
					type: "error",
					title: "Error notification",
					subtitle: "This is an error notification",
					description: "Error code: ERR_500. The server encountered an internal error and was unable to complete your request. " +
						"Please try again later or contact support if the problem persists.",
					timestamp: new Date(),
					onNotificationClick: () => window.alert("Clicked notification 1")
				},
				{
					id: "2",
					type: "warning",
					title: "Warning notification",
					subtitle: "This is a warning notification",
					description: "Your session will expire in 5 minutes due to inactivity. Please save your work to avoid losing any unsaved changes.",
					timestamp: new Date(),
					onNotificationClick: () => window.alert("Clicked notification 2")
				},
				{
					id: "3",
					type: "informational",
					title: "Informational notification",
					subtitle: "This is an informational notification",
					description: "A new version of the application is available. Update now to access the latest features and improvements, " +
						"including enhanced performance and bug fixes.",
					timestamp: new Date(),
					onNotificationClick: () => window.alert("Clicked notification 3")
				},
				{
					id: "4",
					type: "success",
					title: "Success notification",
					subtitle: "Operation completed successfully",
					description: "Your data has been successfully exported to CSV format. The file contains 1,234 records and is ready for download from your downloads folder.",
					timestamp: new Date(),
					onNotificationClick: () => window.alert("Clicked notification 4")
				},
				{
					id: "5",
					type: "error",
					title: "Connection failed",
					subtitle: "Unable to connect to the server",
					description: "Network connection lost. Please check your internet connection and try again. " +
						"If you're behind a firewall, ensure that the required ports are open.",
					timestamp: new Date(),
					onNotificationClick: () => window.alert("Clicked notification 5")
				},
				{
					id: "6",
					type: "warning",
					title: "Storage limit warning",
					subtitle: "You are approaching your storage limit",
					description: "You have used 9.2 GB of your 10 GB storage quota (92%). Consider deleting old files or upgrading your plan to avoid service interruption.",
					timestamp: new Date(),
					onNotificationClick: () => window.alert("Clicked notification 6")
				}
			],

			// Common canvas state variables
			paletteOpened: false,
			showPropertiesDialog: false,
			showPropertiesDialog2: false,
			canvasFileChooserVisible: false,
			canvasFileChooserVisible2: false,
			paletteFileChooserVisible: false,
			paletteFileChooserVisible2: false,
			selectedCanvasDropdownFile: "",
			selectedCanvasDropdownFile2: "",
			selectedPaletteDropdownFile: "",
			selectedPaletteDropdownFile2: "",
			canvasPalette: "",
			canvasPalette2: "",
			selectedInternalObjectModel: true,
			selectedDragWithoutSelect: false,
			selectedAssocLinkCreation: false,
			selectedMarkdownInComments: false,
			selectedMarkdownHTML: true,
			selectedWYSIWYGComments: false,
			selectedMoveNodesInComment: false,
			selectedContextToolbar: false,
			selectedSnapToGridType: SNAP_TO_GRID_NONE,
			selectedLayoutLibrary: LAYOUT_LIBRARY_DAGRE,
			elkLayeredStrategy: ELK_STRATEGY_INTERACTIVE,
			enteredSnapToGridX: "",
			enteredSnapToGridY: "",
			selectedDisplayGridType: DISPLAY_GRID_NONE,
			enteredMajorGridX: "",
			enteredMajorGridY: "",
			enteredMinorGridX: "",
			enteredMinorGridY: "",
			selectedInteractionType: INTERACTION_MOUSE,
			selectedNodeFormatType: NODE_FORMAT_VERTICAL,
			selectedToolbarLayout: TOOLBAR_LAYOUT_TOP,
			selectedToolbarType: TOOLBAR_TYPE_DEFAULT,
			selectedToolbarSize: "md",
			selectedSaveZoom: SAVE_ZOOM_NONE,
			selectedZoomIntoSubFlows: false,
			selectedSingleOutputPortDisplay: false,
			selectedImageDisplay: IMAGE_DISPLAY_SVG_INLINE,
			selectedLinkType: LINK_TYPE_CURVE,
			selectedLinkMethod: LINK_METHOD_PORTS,
			selectedLinkDirection: LINK_DIR_LEFT_RIGHT,
			selectedLinkSelection: LINK_SELECTION_NONE,
			selectedLinkReplaceOnNewConnection: false,
			selectedSplitLinkDroppedOnNode: false,
			selectedRaiseLinksToTopOnHover: false,
			selectedStraightLinksAsFreeform: true,
			selectedKeyboardNavigation: true,
			selectedSelfRefLinks: false,
			selectedAssocLinkType: ASSOC_STRAIGHT,
			selectedCanvasUnderlay: UNDERLAY_NONE,
			selectedExampleApp: EXAMPLE_APP_NONE,
			selectedPaletteLayout: PALETTE_LAYOUT_FLYOUT,
			selectedPaletteHeader: false,
			selectedStateTag: STATE_TAG_NONE,
			selectedTipConfig: {
				"palette": {
					categories: true,
					nodeTemplates: true
				},
				"nodes": true,
				"ports": true,
				"decorations": true,
				"links": true,
				"stateTag": true
			},
			selectedShowBottomPanel: false,
			selectedShowTopPanel: false,
			selectedShowLeftFlyout: false,
			selectedLeftFlyoutUnderToolbar: false,
			selectedShowRightFlyout: false,
			selectedRightFlyoutUnderToolbar: false,
			selectedRightFlyoutDragToResize: false,
			selectedPanIntoViewOnOpen: false,
			selectedExtraCanvasDisplayed: false,
			selectedSaveToPalette: false,
			selectedDropZoneOnExternalDrag: false,
			selectedDisplayCustomizedDropZoneContent: false,
			selectedDisplayCustomizedEmptyCanvasContent: true,
			selectedInsertNodeDroppedOnLink: false,
			selectedHighlightNodeOnNewLinkDrag: false,
			selectedHighlightUnavailableNodes: false,
			selectedCreateSupernodeNonContiguous: false,
			selectedExternalPipelineFlows: false,
			selectedEditingActions: true,
			selectedMoveNodesOnSupernodeResize: true,
			selectedRaiseNodesToTopOnHover: true,
			selectedResizableNodes: false,
			selectedDisplayFullLabelOnHover: false,
			selectedPositionNodeOnRightFlyoutOpen: false,
			selectedNarrowPalette: true,
			selectedSchemaValidation: true,
			selectedAutoLinkOnlyFromSelNodes: false,
			selectedSingleClickAddFromPalette: false,
			selectedBrowserEditMenu: true,
			selectedBoundingRectangles: false,
			selectedNodeLayout: null,
			selectedCanvasLayout: null,
			selectedStateTagTip: "",
			selectedLinksOverNodes: false,

			// Common properties state variables
			propertiesInfo: {},
			propertiesInfo2: {},
			propertiesJson: null,
			selectedPanel: null,
			propertiesValidationHandler: true,
			// Common properties configurable options in the sidepanel
			propertiesContainerType: PROPERTIES_FLYOUT,
			categoryView: CATEGORY_VIEW_ACCORDIONS,
			propertiesSchemaValidation: true,
			applyPropertiesWithoutEdit: false,
			applyOnBlur: false,
			convertValueDataTypes: false,
			disableSaveOnRequiredErrors: true,
			expressionBuilder: true,
			trimSpaces: true,
			displayAdditionalComponents: false,
			heading: false,
			showHeadingDesc: false,
			light: true,
			lightTheme: false,
			carbonV12: true,
			cspEnabled: Boolean(window.__CSP_NONCE__),
			showRequiredIndicator: true,
			showAlertsTab: true,
			enableResize: true,
			iconSwitch: false,
			enableTanstackTable: true,
			initialEditorSize: "small",
			conditionHiddenPropertyHandling: "null",
			conditionDisabledPropertyHandling: "null",
			returnValueFiltering: "[]", // parse to array before passing to config
			disableRowMoveButtonsPropertyIds: "[{ \"name\": \"parameterName\"}]",
			maxLengthForMultiLineControls: 1024,
			maxLengthForSingleLineControls: 128,
			showCharacterCounter: true,
			addRemoveRowsPropertyId: "{ \"name\": \"parameterName\"}",
			addRemoveRowsEnabled: true,
			hideEditButtonPropertyId: "{ \"name\": \"parameterName\"}",
			hideEditButton: false,
			tableButtonEnabledPropertyId: "{ \"name\": \"parameterName\"}",
			tableButtonEnabledButtonId: "",
			tableButtonEnabled: true,
			staticRowsPropertyId: "{ \"name\": \"parameterName\"}",
			staticRowsIndexes: "",
			setActiveTab: "",
			disableWideFlyoutPrimaryButtonForPanelId: "{ \"name\": \"panelName\"}",
			wideFlyoutPrimaryButtonDisabled: false,

			apiSelectedOperation: "",
			selectedPropertiesDropdownFile: "",
			selectedPropertiesFileCategory: "",
			propertiesFileChooserVisible: false,

			notificationConfig: {
				action: "notification",
				label: "Notifications",
				notificationHeader: "Notification Center",
				notificationSubtitle: "subtitle",
				enable: true,
				emptyMessage: "You don't have any notifications right now.",
				clearAllMessage: "Clear all",
				keepOpen: true,
				secondaryButtonLabel: "Custom action",
				secondaryButtonCallback: () => this.log("Secondary button clicked"),
				secondaryButtonDisabled: false
			},
			notificationConfig2: {
				action: "notification",
				label: "Notifications",
				notificationHeader: "Notification Center Canvas 2",
				notificationSubtitle: "subtitle",
				enable: true,
				emptyMessage: "You don't have any notifications right now.",
				clearAllMessage: "Clear all",
				keepOpen: true
			},
			selectedNotificationConfig: true,
			selectedNotificationConfig2: true,

			// Fields used to build the notificationBarConfig prop for the first canvas
			selectedNotificationBar: false,
			notificationBar: {
				title: "Flow updated",
				subtitle: "",
				kind: "error",
				actionButtonLabel: "",
				screenReaderText: "",
				showCloseButton: true
			}
		};

		// There are several functions and variables with the identifiers name and name2. This is needed
		// to support two canvases displayed in the test harness simultaneously.
		this.currentEditorId = null;
		this.currentEditorId2 = null;

		this.consoleout = [];
		this.availableParamDefs = [];

		this.openConsole = this.openConsole.bind(this);
		this.log = this.log.bind(this);
		this.downloadPipelineFlow = this.downloadPipelineFlow.bind(this);
		this.downloadPalette = this.downloadPalette.bind(this);
		this.setDiagramJSON = this.setDiagramJSON.bind(this);
		this.setPaletteJSON = this.setPaletteJSON.bind(this);
		this.setDiagramJSON2 = this.setDiagramJSON2.bind(this);
		this.setPaletteJSON2 = this.setPaletteJSON2.bind(this);
		this.setPropertiesJSON = this.setPropertiesJSON.bind(this);
		this.setFlowNotificationMessages = this.setFlowNotificationMessages.bind(this);
		this.setFlowNotificationMessages2 = this.setFlowNotificationMessages2.bind(this);
		this.setNotificationMessages = this.setNotificationMessages.bind(this);
		this.setNotificationMessages2 = this.setNotificationMessages2.bind(this);
		this.appendNotificationMessages = this.appendNotificationMessages.bind(this);
		this.clearNotificationMessages = this.clearNotificationMessages.bind(this);
		this.setCanvasConfig = this.setCanvasConfig.bind(this);

		this.dismissSingleNotification = this.dismissSingleNotification.bind(this);
		this.dismissAllNotifications = this.dismissAllNotifications.bind(this);

		this.setBreadcrumbsDefinition = this.setBreadcrumbsDefinition.bind(this);
		this.sidePanelCanvas = this.sidePanelCanvas.bind(this);
		this.sidePanelProperties = this.sidePanelProperties.bind(this);
		this.sidePanelAPI = this.sidePanelAPI.bind(this);
		this.closeSidePanelModal = this.closeSidePanelModal.bind(this);
		this.setCanvasDropdownFile = this.setCanvasDropdownFile.bind(this);
		this.setCanvasDropdownFile2 = this.setCanvasDropdownFile2.bind(this);
		this.setPaletteDropdownSelect = this.setPaletteDropdownSelect.bind(this);
		this.setPaletteDropdownSelect2 = this.setPaletteDropdownSelect2.bind(this);

		this.setStateValue = this.setStateValue.bind(this);
		this.getStateValue = this.getStateValue.bind(this);
		this.setDisableRowMoveButtons = this.setDisableRowMoveButtons.bind(this);
		this.setAddRemoveRows = this.setAddRemoveRows.bind(this);
		this.setHideEditButton = this.setHideEditButton.bind(this);
		this.setTableButtonEnabled = this.setTableButtonEnabled.bind(this);
		this.setStaticRows = this.setStaticRows.bind(this);
		this.setActiveTabTopLevel = this.setActiveTabTopLevel.bind(this);
		this.disableWideFlyoutPrimaryButton = this.disableWideFlyoutPrimaryButton.bind(this);

		this.clearSavedZoomValues = this.clearSavedZoomValues.bind(this);
		this.saveToPdf = this.saveToPdf.bind(this);
		this.getPipelineFlow = this.getPipelineFlow.bind(this);
		this.setPipelineFlow = this.setPipelineFlow.bind(this);
		this.addNodeTypeToPalette = this.addNodeTypeToPalette.bind(this);
		this.getCanvasInfo = this.getCanvasInfo.bind(this);
		this.setNodeLabel = this.setNodeLabel.bind(this);
		this.setPortLabel = this.setPortLabel.bind(this);
		this.setNodeDecorations = this.setNodeDecorations.bind(this);
		this.setCommentDecorations = this.setCommentDecorations.bind(this);
		this.setLinkDecorations = this.setLinkDecorations.bind(this);
		this.getZoomToReveal = this.getZoomToReveal.bind(this);
		this.zoomCanvasForObj = this.zoomCanvasForObj.bind(this);
		this.zoomCanvasForLink = this.zoomCanvasForLink.bind(this);
		this.setCommentHighlightText = this.setCommentHighlightText.bind(this);
		this.getPropertyDefName = this.getPropertyDefName.bind(this);

		// common-canvas
		this.contextMenuHandler = this.contextMenuHandler.bind(this);
		this.beforeEditActionHandler = this.beforeEditActionHandler.bind(this);
		this.editActionHandler = this.editActionHandler.bind(this);
		this.extraCanvasEditActionHandler = this.extraCanvasEditActionHandler.bind(this);
		this.clickActionHandler = this.clickActionHandler.bind(this);
		this.extraCanvasClickActionHandler = this.extraCanvasClickActionHandler.bind(this);
		this.decorationActionHandler = this.decorationActionHandler.bind(this);
		this.selectionChangeHandler = this.selectionChangeHandler.bind(this);
		this.selectionChangeHandler2 = this.selectionChangeHandler2.bind(this);
		this.layoutHandler = this.layoutHandler.bind(this);
		this.tipHandler = this.tipHandler.bind(this);
		this.actionLabelHandler = this.actionLabelHandler.bind(this);
		this.propertiesActionLabelHandler = this.propertiesActionLabelHandler.bind(this);

		this.getNodeForm = this.getNodeForm.bind(this);
		this.refreshContent = this.refreshContent.bind(this);

		// common-properties
		this.openPropertiesEditorDialog = this.openPropertiesEditorDialog.bind(this);
		this.closePropertiesEditorDialog = this.closePropertiesEditorDialog.bind(this);
		this.closePropertiesEditorDialog2 = this.closePropertiesEditorDialog2.bind(this);
		this.setPropertiesDropdownSelect = this.setPropertiesDropdownSelect.bind(this);
		this.validateProperties = this.validateProperties.bind(this);
		this.setPropertiesConfigOption = this.setPropertiesConfigOption.bind(this);
		// properties callbacks
		this.applyPropertyChanges = this.applyPropertyChanges.bind(this);
		this.customHeaderHandler = this.customHeaderHandler.bind(this);
		this.buttonHandler = this.buttonHandler.bind(this);
		this.buttonIconHandler = this.buttonIconHandler.bind(this);
		this.propertyIconHandler = this.propertyIconHandler.bind(this);
		this.validationHandler = this.validationHandler.bind(this);
		this.titleChangeHandler = this.titleChangeHandler.bind(this);
		this.propertyListener = this.propertyListener.bind(this);
		this.propertyActionHandler = this.propertyActionHandler.bind(this);
		this.propertiesControllerHandler = this.propertiesControllerHandler.bind(this);
		this.propertiesControllerHandler2 = this.propertiesControllerHandler2.bind(this);
		this.panelTitleHandler = this.panelTitleHandler.bind(this);
		this.helpClickHandler = this.helpClickHandler.bind(this);
		this.tooltipLinkHandler = this.tooltipLinkHandler.bind(this);

		// Array to handle external flows. It is initialized to contain sub-flows
		// used by the test flow: externalMainCanvas.json
		this.externalPipelineFlows = [];
		this.externalPipelineFlows["external-sub-flow-url-1"] = EXTERNAL_SUB_FLOW_CANVAS_1;
		this.externalPipelineFlows["external-sub-flow-url-2"] = EXTERNAL_SUB_FLOW_CANVAS_2;

		this.setApiSelectedOperation = this.setApiSelectedOperation.bind(this);

		this.harnessNotificationMessages = [];
		this.flowNotificationMessages = [];

		try {
			this.canvasController = new CanvasController();
			// this.canvasController.setPipelineFlow(allTypesCanvas);
			// this.canvasController.setPipelineFlowPalette(modelerPalette);
			this.canvasController2 = new CanvasController();
			// this.canvasController.setLoggingState(true);
		} catch (err) {
			console.error("Error setting up canvas controllers: " + err);
		}

		// Add these methods to the global document object so they can be called
		// from the Cypress test cases.
		document.setCanvasConfig = this.setCanvasConfig;
		document.canvasController = this.canvasController;
		document.canvasController2 = this.canvasController2;
		document.setCanvasDropdownFile = this.setCanvasDropdownFile;
		document.setCanvasDropdownFile2 = this.setCanvasDropdownFile2;
		document.setPaletteDropdownSelect = this.setPaletteDropdownSelect;
		document.setPaletteDropdownSelect2 = this.setPaletteDropdownSelect2;
		document.setPropertiesDropdownSelect = this.setPropertiesDropdownSelect;
		this.locale = "en";
		this.initLocale();

		// Sample palette header object for display below the Search bar and above
		// the scrollable area for categories and nodes.
		this.paletteHeader = (
			<div className="harness-palette-header">
				<Button kind="tertiary" onClick={() => window.alert("Test button clicked!")}>
					Test Button
				</Button>
			</div>
		);

		// Create the empty canvas div so we don't create a new object on each render
		// which would cause a refresh.
		this.emptyCanvasDiv = (
			<div>
				<Isvg src={BlankCanvasImage} aria-label="Empty canvas - add nodes to get started" alt="Empty canvas illustration" className="harness-empty-image" />
				<span className="harness-empty-text">
					<FormattedMessage
						id={"canvas.emptyText"}
						values={{ br: <br key="br" /> }}
					/>
				</span>
				<button className="harness-empty-link"
					onClick={this.handleEmptyCanvasLinkClick}
				><FormattedMessage id={"canvas.emptyLink"} /></button>
			</div>
		);

		// Create the drop zone canvas div so we don't create a new object on each render
		// which would cause a refresh.
		this.dropZoneCanvasDiv = (
			<div>
				<div className="dropzone-canvas" />
				<div className="dropzone-canvas-rect" />
				<span className="dropzone-canvas-text">Drop a data object here<br />to add to canvas.</span>
			</div>
		);

		// Create messages here (not in the render) since that would cause
		// unnecessary renders inside common-canvas and/or common-properties.
		this.messages = getMessages(this.locale, [
			CommandActionsBundles, CommonCanvasBundles, CommonPropsBundles, PaletteBundles, ToolbarBundles,
			HarnessBundles]); // Allow test harness to override labels
	}

	componentDidMount() {
		this.applyCarbonStylesheet();
		this.setBreadcrumbsDefinition();
		const that = this;
		FormsService.getFiles(PARAM_DEFS)
			.then(function(res) {
				if (Array.isArray(res)) {
					that.availableParamDefs = res;
				}
			});
	}

	// Sets the state to the config passed in by adding whatever is
	// passed in to the current state. This is called by the Cypress
	// testcases to set the test harness state in one go.
	setCanvasConfig(config) {
		this.setState(config);
	}

	setCanvasDropdownFile(selectedCanvasDropdownFile) {
		if (selectedCanvasDropdownFile === CHOOSE_FROM_LOCATION) {
			this.setState({
				canvasFileChooserVisible: true,
				selectedCanvasDropdownFile: CHOOSE_FROM_LOCATION
			});
		} else {
			var that = this;
			this.setState({
				selectedCanvasDropdownFile: selectedCanvasDropdownFile,
				canvasFileChooserVisible: false
			}, function() {
				that.log("Submit canvas diagram", that.state.selectedCanvasDropdownFile);
				FormsService.getFileContent("diagrams", that.state.selectedCanvasDropdownFile)
					.then(function(res) {
						that.setDiagramJSON(res);
					});
			});
		}
	}

	setCanvasDropdownFile2(selectedCanvasDropdownFile2) {
		if (selectedCanvasDropdownFile2 === CHOOSE_FROM_LOCATION) {
			this.setState({
				canvasFileChooserVisible2: true,
				selectedCanvasDropdownFile2: CHOOSE_FROM_LOCATION
			});
		} else {
			var that = this;
			this.setState({
				selectedCanvasDropdownFile2: selectedCanvasDropdownFile2,
				canvasFileChooserVisible2: false
			}, function() {
				that.log("Submit canvas diagram", that.state.selectedCanvasDropdownFile2);
				FormsService.getFileContent("diagrams", that.state.selectedCanvasDropdownFile2)
					.then(function(res) {
						that.setDiagramJSON2(res);
					});
			});
		}
	}

	setPaletteDropdownSelect(selectedPaletteDropdownFile) {
		if (selectedPaletteDropdownFile === CHOOSE_FROM_LOCATION) {
			this.setState({
				paletteFileChooserVisible: true,
				selectedPaletteDropdownFile: CHOOSE_FROM_LOCATION
			});
		} else {
			var that = this;
			this.setState({
				selectedPaletteDropdownFile: selectedPaletteDropdownFile,
				canvasPalette: "",
				paletteFileChooserVisible: false
			}, function() {
				that.log("Submit canvas palette", that.state.selectedPaletteDropdownFile);
				FormsService.getFileContent("palettes", that.state.selectedPaletteDropdownFile)
					.then(function(res) {
						that.setPaletteJSON(res);
					});
			});
		}
	}

	setPaletteDropdownSelect2(selectedPaletteDropdownFile2) {
		if (selectedPaletteDropdownFile2 === CHOOSE_FROM_LOCATION) {
			this.setState({
				paletteFileChooserVisible2: true,
				selectedPaletteDropdownFile2: CHOOSE_FROM_LOCATION
			});
		} else {
			var that = this;
			this.setState({
				selectedPaletteDropdownFile2: selectedPaletteDropdownFile2,
				canvasPalette2: "",
				paletteFileChooserVisible2: false
			}, function() {
				that.log("Submit canvas palette", that.state.selectedPaletteDropdownFile2);
				FormsService.getFileContent("palettes", that.state.selectedPaletteDropdownFile2)
					.then(function(res) {
						that.setPaletteJSON2(res);
					});
			});
		}
	}

	setPropertiesDropdownSelect(selectedPropertiesDropdownFile, selectedPropertiesFileCategory) {
		// close any existing properties before opening a new properties file
		this.closePropertiesEditorDialog();

		if (selectedPropertiesDropdownFile === CHOOSE_FROM_LOCATION) {
			this.setState({
				propertiesFileChooserVisible: true,
				selectedPropertiesDropdownFile: CHOOSE_FROM_LOCATION
			});
		} else {
			const that = this;
			this.setState({
				selectedPropertiesDropdownFile: selectedPropertiesDropdownFile,
				selectedPropertiesFileCategory: selectedPropertiesFileCategory,
				propertiesFileChooserVisible: false
			}, function() {
				that.log("Submit common properties file", that.state.selectedPropertiesDropdownFile);
				FormsService.getFileContent(PARAM_DEFS, that.state.selectedPropertiesDropdownFile)
					.then(function(res) {
						that.setPropertiesJSON(res);
					});
			});
		}
	}

	getLabel(labelId, defaultLabel) {
		return (<FormattedMessage id={labelId} defaultMessage={defaultLabel} />);
	}

	dismissSingleNotification(notification) {
		this.setState((prevState) => ({
			carbonNotifications: prevState.carbonNotifications.filter((n) => n.id !== notification.id)
		}));
		this.log("Dismissed notification: " + notification.id);
	}

	dismissAllNotifications() {
		this.setState({ carbonNotifications: [] });
		this.log("Dismissed all notifications");
	}

	getPropertyDefName(node) {
		if (node.op) {
			const foundName = this.availableParamDefs.find((n) => n.startsWith(node.op));
			if (foundName) {
				return {
					fileName: foundName,
					type: PARAM_DEFS
				};
			}
		}
		return {
			fileName: "appDefault_paramDef.json",
			type: PARAM_DEFS
		};
	}

	getNodeForm(nodeId, pipelineId, canvasController, callback) {
		// set current parameterSet
		// get the current parameters for the node from the internal ObjectModel
		const node = canvasController.getNode(nodeId, pipelineId);
		const propertyDef = this.getPropertyDefName(node);
		FormsService.getFileContent(propertyDef.type, propertyDef.fileName)
			.then(function(res) {
				const response = res;
				if (node) {
					if (!isEmpty(node.parameters)) {
						response.current_parameters = node.parameters;
					}
					if (!isEmpty(node.uiParameters)) {
						response.current_ui_parameters = node.uiParameters;
					}
					if (!response.titleDefinition) {
						response.titleDefinition = {};
					}
					response.titleDefinition.title = node.label;
				}
				callback(response);
			});
	}

	setDiagramJSON(canvasJson) {
		this.canvasController.getCommandStack().clearCommandStack();
		if (canvasJson) {
			this.canvasController.setPipelineFlow(canvasJson);
			this.setFlowNotificationMessages();
			this.setBreadcrumbsDefinition();
			this.log("Canvas diagram set");
		} else {
			this.log("Canvas diagram cleared");
		}
	}

	setDiagramJSON2(canvasJson) {
		this.canvasController2.getCommandStack().clearCommandStack();
		if (canvasJson) {
			this.canvasController2.setPipelineFlow(canvasJson);
			this.setFlowNotificationMessages2();
			this.log("Canvas diagram set 2");
		} else {
			this.log("Canvas diagram cleared 2");
		}
	}

	setFlowNotificationMessages() {
		let flowErrorMessages = [];
		let flowWarningMessages = [];

		// Generate notification messages for all the nodes within the current pipeline.
		const currentPipelineId = this.canvasController.getCurrentBreadcrumb().pipelineId;
		const nodeMessages = this.canvasController.getFlowMessages(currentPipelineId);
		const nodeNotificationMessages = this.generateNodeNotificationMessages(nodeMessages, currentPipelineId);

		const nodeErrorMessages = nodeNotificationMessages.errorMessages;
		const nodeWarningMessages = nodeNotificationMessages.warningMessages;

		const currentFlowSupernodes = this.canvasController.getSupernodes(currentPipelineId);
		currentFlowSupernodes.forEach((supernode) => {
			const supernodeSubflowMessages = this.generateFlowNotificationMessages(supernode.subflow_ref.pipeline_id_ref, supernode.label, currentPipelineId);
			flowErrorMessages = flowErrorMessages.concat(supernodeSubflowMessages.errorMessages);
			flowWarningMessages = flowWarningMessages.concat(supernodeSubflowMessages.warningMessages);
		});

		// Generate notification messages for all the pipelines within the pipeline flow.
		const primaryPipelineId = this.canvasController.getPrimaryPipelineId();
		const flowNotificationMessages = this.generateFlowNotificationMessages(primaryPipelineId, "Primary", currentPipelineId);

		flowErrorMessages = flowErrorMessages.concat(flowNotificationMessages.errorMessages);
		flowWarningMessages = flowWarningMessages.concat(flowNotificationMessages.warningMessages);

		const notificationMessages = nodeErrorMessages.concat(flowErrorMessages)
			.concat(nodeWarningMessages)
			.concat(flowWarningMessages);

		this.flowNotificationMessages = notificationMessages;
		this.setNotificationMessages(this.flowNotificationMessages.concat(this.harnessNotificationMessages));
	}

	setNotificationMessages(messages) {
		this.canvasController.setNotificationMessages(messages);
		this.log("Set Notification Message", "Set " + messages.length + " notification messages");
	}

	setFlowNotificationMessages2(pipelineId) {
		const notificationMessages = [];
		const nodeMessages = this.canvasController2.getFlowMessages(pipelineId);
		for (const nodeId in nodeMessages) {
			if (has(nodeMessages, nodeId)) {
				const node = nodeMessages[nodeId];
				const errors = node.filter(function(message) {
					return message.type === NOTIFICATION_MESSAGE_TYPE.ERROR;
				});

				const warnings = node.filter(function(message) {
					return message.type === NOTIFICATION_MESSAGE_TYPE.WARNING;
				});

				const type = errors.length > 0 ? NOTIFICATION_MESSAGE_TYPE.ERROR : NOTIFICATION_MESSAGE_TYPE.WARNING;
				let generatedMessage = this.canvasController2.getNode(nodeId, pipelineId).label + " node has ";
				if (errors.length > 0) {
					generatedMessage += errors.length + " errors";
					if (warnings.length > 0) {
						generatedMessage += " and ";
					}
				}
				if (warnings.length > 0) {
					generatedMessage += warnings.length + " warnings";
				}

				const summarizedMessage = {
					id: "notification-" + nodeId,
					title: this.canvasController2.getNode(nodeId, pipelineId).label,
					type: type,
					content: generatedMessage,
					callback: this.nodeNotificationMessageCallback.bind(this, nodeId, pipelineId, true)
				};

				notificationMessages.push(summarizedMessage);
			}
		}
		this.setNotificationMessages2(notificationMessages);
	}

	setNotificationMessages2(messages) {
		this.canvasController2.setNotificationMessages(messages);
		this.log("Set Notification Message", "Canvas2 Set " + messages.length + " notification messages");
	}

	setBreadcrumbsDefinition() {
		const breadcrumbs = this.canvasController.getBreadcrumbs();
		breadcrumbs[0].label = PRIMARY;
		this.setState({ breadcrumbsDef: breadcrumbs });
	}

	setPaletteJSON(paletteJson) {
		this.canvasController.setPipelineFlowPalette(paletteJson);
		this.log("Palette set");
	}

	setPaletteJSON2(paletteJson) {
		this.canvasController2.setPipelineFlowPalette(paletteJson);
		this.log("Palette set 2");
	}

	setPropertiesJSON(propertiesJson) {
		if (this.state.selectedPropertiesDropdownFile === "convertValueDataTypes_paramDef.json") {
			window.console.warn("Warning: This param def file requires the convertValueDataTypes toggle to be switched on to prevent errors ");
		}

		this.setState({ propertiesJson: propertiesJson }, () => {
			this.openPropertiesEditorDialog();
		});
		this.log("Properties set");
	}

	// Returns the notificationBarConfig for the first canvas or null if the
	// notification bar is not enabled in the side panel.
	getNotificationBarConfig() {
		if (!this.state.selectedNotificationBar) {
			return null;
		}
		const bar = this.state.notificationBar;
		const config = {
			title: bar.title,
			kind: bar.kind
		};
		if (bar.subtitle) {
			config.subtitle = bar.subtitle;
		}
		if (bar.actionButtonLabel) {
			config.actionButtonLabel = bar.actionButtonLabel;
			config.onActionButtonClick = () => this.log("Notification bar action button clicked");
		}
		if (bar.showCloseButton) {
			config.onCloseButtonClick = () => {
				this.setState({ selectedNotificationBar: false });
				this.log("Notification bar closed");
			};
		}
		if (bar.screenReaderText) {
			config.screenReaderText = bar.screenReaderText;
		}
		return config;
	}

	// Called by canvas sidepanel to set state variables
	setStateValue(field, value) {
		const data = {};
		data[field] = value;
		this.setState(data);
		this.log(field + " = " + value);
	}

	// Called by canvas sidepanel to get state variables
	getStateValue(field) {
		return this.state[field];
	}

	setPipelineFlow(flow) {
		this.canvasController.setPipelineFlow(flow);
		this.log("Updated pipeline flow");
	}

	setApiSelectedOperation(operation) {
		this.setState({ apiSelectedOperation: operation });
		this.log("API Operation Selected");
	}

	getPipelineFlow() {
		// If we're displaying a sample app, get its canvas controller.
		const canvasController = this.canvasRef?.current ? this.canvasRef.current.canvasController : this.canvasController;

		try {
			return canvasController.getPipelineFlow();
		} catch (err) {
			this.log("Schema validation error: " + err);
			return "Schema validation error";
		}
	}

	getPaletteData(canvController) {
		const canvasController = canvController ? canvController : this.canvasController;
		try {
			return canvasController.getPaletteData();
		} catch (err) {
			this.log("Schema validation error: " + err);
			return "Schema validation error";
		}
	}

	getCanvasInfo() {
		return this.canvasController.getObjectModel().getCanvasInfoPipeline();
	}

	setNodeLabel(nodeId, newLabel) {
		this.canvasController.setNodeLabel(nodeId, newLabel);
		this.log("Set new node label", { nodeId: nodeId, nodeLabel: newLabel });
	}

	setPortLabel(nodeId, portId, newLabel, portType) {
		if (portType === INPUT_PORT) {
			this.canvasController.setInputPortLabel(nodeId, portId, newLabel);
		} else if (portType === OUTPUT_PORT) {
			this.canvasController.setOutputPortLabel(nodeId, portId, newLabel);
		}
		this.log("Set new port label", { nodeId: nodeId, portLabel: newLabel, portType: portType });
	}

	setNodeDecorations(nodeId, newDecorations) {
		let newDecs = JSON.parse(newDecorations);
		if (isEmpty(newDecs)) {
			newDecs = null;
		}
		this.canvasController.setNodeDecorations(nodeId, newDecs);
		this.log("Set new node decorations", { nodeId: nodeId, newDecorations: newDecs });
	}

	setLinkDecorations(linkId, newDecorations) {
		let newDecs = JSON.parse(newDecorations);
		if (isEmpty(newDecs)) {
			newDecs = null;
		}
		this.canvasController.setLinkDecorations(linkId, newDecs);
		this.log("Set new link decorations", { linkId: linkId, newDecorations: newDecs });
	}

	setCommentDecorations(commentId, newDecorations) {
		let newDecs = JSON.parse(newDecorations);
		if (isEmpty(newDecs)) {
			newDecs = null;
		}
		this.canvasController.setCommentDecorations(commentId, newDecs);
		this.log("Set new comment decorations", { commentId: commentId, newDecorations: newDecs });
	}

	getZoomToReveal(nodeId, xOffset, yOffset) {
		this.log("Zoom object requested");
		return this.canvasController.getZoomToReveal([nodeId], xOffset, yOffset); // Need to pass node Id in an array
	}

	// Called by properties sidepanel to set state variables
	setPropertiesConfigOption(option, value) {
		const newState = {};
		newState[option] = value;

		if (option === "applyOnBlur" && value === true) {
			newState.disableSaveOnRequiredErrors = false;
		}

		this.setState(newState);
		this.log("set properties option", newState);
	}

	// Button to call propertiesController to set addRemoveRows
	setAddRemoveRows() {
		if (this.propertiesController) {
			try {
				const addRemovePropertyId = JSON.parse(this.state.addRemoveRowsPropertyId);
				this.propertiesController.setAddRemoveRows(addRemovePropertyId, this.state.addRemoveRowsEnabled);
			} catch (ex) {
				console.error(ex);
			}
		}
	}

	setHideEditButton() {
		if (this.propertiesController) {
			try {
				const editButtonPropertyId = JSON.parse(this.state.hideEditButtonPropertyId);
				this.propertiesController.setHideEditButton(editButtonPropertyId, this.state.hideEditButton);
			} catch (ex) {
				console.error(ex);
			}
		}
	}

	// Button to call propertiesController to setTableButtonEnabled
	setTableButtonEnabled() {
		if (this.propertiesController) {
			try {
				const tableButtonPropertyId = JSON.parse(this.state.tableButtonEnabledPropertyId);
				this.propertiesController.setTableButtonEnabled(tableButtonPropertyId, this.state.tableButtonEnabledButtonId, this.state.tableButtonEnabled);
			} catch (ex) {
				console.error(ex);
			}
		}
	}

	// Button to call propertiesController to set staticRows
	setStaticRows() {
		if (this.propertiesController) {
			try {
				const staticRowsPropertyId = JSON.parse(this.state.staticRowsPropertyId);
				const staticRows = JSON.parse(this.state.staticRowsIndexes);
				this.propertiesController.updateStaticRows(staticRowsPropertyId, staticRows);
			} catch (ex) {
				console.error(ex);
			}
		}
	}

	// Button to call propertiesController to set active top level tab
	setActiveTabTopLevel() {
		if (this.propertiesController) {
			try {
				const activeTab = this.state.setActiveTab;
				this.propertiesController.setTopLevelActiveGroupId(activeTab);
			} catch (ex) {
				console.error(ex);
			}
		}
	}

	// Button to call propertiesController to set addRemoveRows
	disableWideFlyoutPrimaryButton() {
		if (this.propertiesController) {
			try {
				const wideFlyoutPropertyId = JSON.parse(this.state.disableWideFlyoutPrimaryButtonForPanelId);
				this.propertiesController.setWideFlyoutPrimaryButtonDisabled(wideFlyoutPropertyId, this.state.wideFlyoutPrimaryButtonDisabled);
			} catch (ex) {
				console.error(ex);
			}
		}
	}

	setDisableRowMoveButtons() {
		if (this.propertiesController) {
			try {
				const disableRowMovePropertyIds = JSON.parse(this.state.disableRowMoveButtonsPropertyIds);
				this.propertiesController.setDisableRowMoveButtons(disableRowMovePropertyIds);
			} catch (ex) {
				console.error(ex);
			}
		}
	}

	initLocale() {
		const languages = { "en": "en", "eo": "eo" };
		// Get locale from browser
		const browserLocale = navigator.language.toLowerCase();
		const browserLocaleWithoutRegionCode = browserLocale.split(/[-_]/)[0];

		if (browserLocale in languages) {
			this.locale = languages[browserLocale];
		} else if (browserLocaleWithoutRegionCode in languages) {
			this.locale = languages[browserLocaleWithoutRegionCode];
		}
	}

	zoomCanvasForObj(zoomObject, objId) {
		const pipelineId = this.canvasController.getPrimaryPipelineId();
		const stylePipelineObj = {};
		stylePipelineObj[pipelineId] = [objId];
		const styleSpec = { body: { default: "fill: coral; stroke: red;", hover: "fill: cornflowerblue; stroke: blue;" } };
		this.canvasController.removeAllStyles(true);
		this.canvasController.setObjectsStyle(stylePipelineObj, styleSpec, true);
		this.canvasController.zoomTo(zoomObject);
		this.log("Zoomed canvas");
	}

	zoomCanvasForLink(zoomObject, linkId) {
		const pipelineId = this.canvasController.getPrimaryPipelineId();
		const styleLink = {};
		styleLink[pipelineId] = [linkId];
		const styleSpec = { line: { default: "stroke: coral; stroke-width: 4px", hover: "stroke: blue; stroke-width: 4px" } };
		this.canvasController.removeAllStyles(true);
		this.canvasController.setLinksStyle(styleLink, styleSpec, true);
		this.canvasController.zoomTo(zoomObject);
		this.log("Zoomed canvas");
	}

	setCommentHighlightText(text) {
		this.canvasController.setCommentHighlightText("", text);
		this.log("Set Comment Highlight Text");
	}

	clearSavedZoomValues() {
		this.canvasController.clearSavedZoomValues();
		this.canvasController2.clearSavedZoomValues();
	}

	// Saves the canvas objects into and image and then places that image into
	// a PDF file. Creating the image takes quite a while to execute so it would
	// probably need a progress indicator if it was implemented in an application.
	saveToPdf() {
		const svgAreaElements = document
			.getElementById("d3-svg-canvas-div-0")
			.getElementsByClassName("svg-area");

		const dims = this.canvasController.getCanvasDimensionsWithPadding();
		const heightToWidthRatio = dims.height / dims.width;

		htmlToImage.toPng(svgAreaElements[0], {
			filter: (node) => this.shouldIncludeInImage(node),
			height: dims.height,
			width: dims.width
		})
			.then(function(dataUrl) {
				const img = document.createElement("img"); // new Image();
				img.src = dataUrl;

				const doc = new jsPDF();
				doc.addImage(img, "PNG", 10, 10, 190, 190 * heightToWidthRatio);
				doc.save("common-canvas.pdf");
			})
			.catch(function(error) {
				console.error("An error occurred create the PNG image.", error);
			});
	}

	// Returns true if the node passed in should be included in a saved image of the canvas.
	// The only node that is excluded is the canvas background rectangle which has the
	// same dimensions as the viewport which is often smaller than the canvas itself.
	shouldIncludeInImage(node) {
		return node?.classList ? !(node.classList.contains("d3-svg-background")) : true;
	}

	generateNodeNotificationMessages(nodeMessages, currentPipelineId) {
		const nodeErrorMessages = [];
		const nodeWarningMessages = [];

		for (const nodeId in nodeMessages) {
			if (has(nodeMessages, nodeId)) {
				const nodeMessage = nodeMessages[nodeId];
				const errors = nodeMessage.filter(function(message) {
					return message.type === NOTIFICATION_MESSAGE_TYPE.ERROR;
				});

				const warnings = nodeMessage.filter(function(message) {
					return message.type === NOTIFICATION_MESSAGE_TYPE.WARNING;
				});

				const node = this.canvasController.getNode(nodeId, currentPipelineId);
				let generatedMessage = node.label + " node has ";
				if (errors.length > 0) {
					generatedMessage += errors.length + " errors";
					if (warnings.length > 0) {
						generatedMessage += " and ";
					}
				}
				if (warnings.length > 0) {
					generatedMessage += warnings.length + " warnings";
				}

				const type = errors.length > 0 ? NOTIFICATION_MESSAGE_TYPE.ERROR : NOTIFICATION_MESSAGE_TYPE.WARNING;
				const summarizedMessage = {
					id: "notification-" + nodeId,
					title: node.label,
					type: type,
					content: generatedMessage,
					callback: this.nodeNotificationMessageCallback.bind(this, nodeId, currentPipelineId, false)
				};

				if (type === NOTIFICATION_MESSAGE_TYPE.ERROR) {
					nodeErrorMessages.push(summarizedMessage);
				} else {
					nodeWarningMessages.push(summarizedMessage);
				}
			}
		}

		return {
			errorMessages: nodeErrorMessages,
			warningMessages: nodeWarningMessages
		};
	}

	generateFlowNotificationMessages(pipelineId, flowLabel, currentPipelineId) {
		let flowErrorMessages = [];
		let flowWarningMessages = [];

		if (pipelineId !== currentPipelineId) {
			const nodesInFlow = this.canvasController.getNodes(pipelineId);
			let flowErrorCount = 0;
			let flowWarningCount = 0;
			nodesInFlow.forEach((node) => {
				if (has(node, "subflow_ref.pipeline_id_ref")) {
					const subflowMessages = this.generateFlowNotificationMessages(node.subflow_ref.pipeline_id_ref, node.label, currentPipelineId);
					flowErrorMessages = flowErrorMessages.concat(subflowMessages.errorMessages);
					flowWarningMessages = flowWarningMessages.concat(subflowMessages.warningMessages);
				}

				const nodeMessages = this.canvasController.getNodeMessages(node.id, pipelineId);
				if (nodeMessages && nodeMessages.length > 0) {
					let errors = 0;
					let warnings = 0;
					forIn(nodeMessages, (nodeMessage) => {
						if (nodeMessage.type === NOTIFICATION_MESSAGE_TYPE.ERROR) {
							errors++;
						} else if (nodeMessage.type === NOTIFICATION_MESSAGE_TYPE.WARNING) {
							warnings++;
						}
					});
					if (errors > 0) {
						flowErrorCount++;
					} else if (warnings > 0) {
						flowWarningCount++;
					}
				}
			});

			if (flowErrorCount > 0 || flowWarningCount > 0) {
				let generatedMessage = flowLabel + " flow has ";
				if (flowErrorCount > 0) {
					generatedMessage += flowErrorCount + " errors";
					if (flowWarningCount > 0) {
						generatedMessage += " and ";
					}
				}
				if (flowWarningCount > 0) {
					generatedMessage += flowWarningCount + " warnings";
				}

				const type = flowErrorCount > 0 ? NOTIFICATION_MESSAGE_TYPE.ERROR : NOTIFICATION_MESSAGE_TYPE.WARNING;
				const summarizedMessage = {
					id: "notification-flow-" + pipelineId,
					title: flowLabel,
					type: type,
					content: generatedMessage,
					callback: this.flowNotificationMessageCallback.bind(this, pipelineId)
				};

				if (type === NOTIFICATION_MESSAGE_TYPE.ERROR) {
					flowErrorMessages.push(summarizedMessage);
				} else {
					flowWarningMessages.push(summarizedMessage);
				}
			}
		}

		return {
			errorMessages: flowErrorMessages,
			warningMessages: flowWarningMessages
		};
	}

	appendNotificationMessages(message) {
		this.harnessNotificationMessages = this.harnessNotificationMessages.concat(message);
		this.canvasController.setNotificationMessages(this.canvasController.getNotificationMessages().concat(message));
		this.log("Set Notification Messages", "Set " + (this.canvasController.getNotificationMessages().length) + " notification messages");
	}

	addNodeTypeToPalette(nodeTypeObj, category, categoryLabel) {
		this.canvasController.addNodeTypeToPalette(nodeTypeObj, category, categoryLabel);
		this.log("Added nodeType to palette", { nodeTypeObj: nodeTypeObj, category: category, categoryLabel: categoryLabel });
	}

	clearNotificationMessages(messageId) {
		this.harnessNotificationMessages = [];
		this.flowNotificationMessages = [];
		this.canvasController.clearNotificationMessages();
		this.log("Cleared Notification Message");
	}

	// Open node editor on notification message click
	nodeNotificationMessageCallback(nodeId, pipelineId, inExtraCanvas) {
		if (inExtraCanvas) {
			this.canvasController2.setSelections([nodeId], pipelineId);
			this.canvasController2.closeNotificationPanel();
			this.editNodeHandler(nodeId, pipelineId, inExtraCanvas);
		} else {
			this.canvasController.setSelections([nodeId], pipelineId);
			this.canvasController.closeNotificationPanel();
			this.editNodeHandler(nodeId, pipelineId);
		}
	}

	// Open the flow on notification message click
	flowNotificationMessageCallback(pipelineId) {
		this.canvasController.displaySubPipeline({ pipelineId: pipelineId });
		this.setBreadcrumbsDefinition();
		this.canvasController.closeNotificationPanel();
	}

	sidePanelCanvas() {
		this.setState({
			openSidepanelCanvas: !this.state.openSidepanelCanvas,
			openSidepanelProperties: false,
			openSidepanelAPI: false,
			selectedPanel: SIDE_PANEL_CANVAS
		});
	}

	sidePanelProperties() {
		this.setState({
			openSidepanelProperties: !this.state.openSidepanelProperties,
			openSidepanelCanvas: false,
			openSidepanelAPI: false,
			selectedPanel: SIDE_PANEL_MODAL
		});
	}

	sidePanelAPI() {
		this.setState({
			openSidepanelAPI: !this.state.openSidepanelAPI,
			openSidepanelCanvas: false,
			openSidepanelProperties: false,
			selectedPanel: SIDE_PANEL_API
		});
	}

	isSidePanelOpen() {
		return this.state.openSidepanelCanvas || this.state.openSidepanelProperties || this.state.openSidepanelAPI;
	}

	closeSidePanelModal() {
		this.setState({
			openSidepanelProperties: false,
			openSidepanelCanvas: false,
			openSidepanelAPI: false,
			selectedPanel: null
		});
	}

	log(evt, data) {
		const now = new Date();
		const e = {
			"timestamp": now.toLocaleString() + " " + now.getMilliseconds(),
			"event": evt,
			"data": data
		};

		this.consoleout.push(e);

		// Add console output to the global document so the test harness can access it
		document.eventLog = this.consoleout;

		this.canvasController.log("-------------------------------");
		this.canvasController.log("Test Harness logging");
		this.canvasController.log("-------------------------------");

		this.setState({ consoleout: this.consoleout });

		if (this.state.consoleOpened) {
			const objDiv = document.getElementsByClassName("harness-app-console")[0];
			objDiv.scrollTop = objDiv.scrollHeight;
		}
	}

	openConsole() {
		this.setState({ consoleOpened: !this.state.consoleOpened });
	}

	goToStudio() {
		try {
			const saved = localStorage.getItem("elyra-studio-state");
			const studioState = saved ? JSON.parse(saved) : {};
			studioState.pipelineFlow = this.canvasController.getPipelineFlow();
			localStorage.setItem("elyra-studio-state", JSON.stringify(studioState));
		} catch {
			// ignore
		}
		window.location.assign("/#/studio");
	}

	loadFromStudio() {
		try {
			const saved = localStorage.getItem("elyra-studio-harness-config");
			if (!saved) {
				this.log("Load from Studio: no Studio configuration found — use Save to Harness in Canvas Studio first");
				return;
			}
			const config = JSON.parse(saved);
			if (config.palette) {
				this.canvasController.setPipelineFlowPalette(config.palette);
				this.log("Palette loaded from Studio");
			}
			if (config.pipelineFlow) {
				this.canvasController.getCommandStack().clearCommandStack();
				this.canvasController.setPipelineFlow(config.pipelineFlow);
				this.setFlowNotificationMessages();
				this.setBreadcrumbsDefinition();
				this.canvasController.zoomToFit();
				this.log("Pipeline flow loaded from Studio");
			}
		} catch (err) {
			this.log("Load from Studio: failed to parse Studio configuration — " + err);
		}
	}

	downloadPipelineFlow() {
		const pipelineFlow = this.getPipelineFlow();
		const canvas = JSON.stringify(pipelineFlow, null, 2);
		JavascriptFileDownload(canvas, "canvas.json");
	}

	downloadPalette() {
		const paletteData = this.getPaletteData();
		const palette = JSON.stringify(paletteData, null, 2);
		JavascriptFileDownload(palette, "palette.json");
	}

	clickActionHandler(source) {
		this.canvasController.log("-------------------------------");
		this.canvasController.log("Test Harness clickActionHandler");
		this.canvasController.log("-------------------------------");

		// Log in harness console for use by tests.
		this.log("clickActionHandler", source);

		// TODO - Logging causes the entire canvas to be refreshed. This can cause
		// problems if the click action handler is called while common-canvas is
		// in the middle of processing an event. Preferably, common-canvas should be
		//  fixed to only issue a click action after it has finished all processing
		// or logging in the test harness should be refactored to not cause the
		// canvas to refresh.
		// this.log("clickActionHandler()", source);
		if (source.objectType === "node" &&
			((this.state.selectedDragWithoutSelect &&
				source.clickType === "SINGLE_CLICK" &&
				this.canvasController.getSelectedObjectIds().length === 1) ||
				(!this.state.selectedDragWithoutSelect &&
					source.clickType === "DOUBLE_CLICK"))) {
			this.editNodeHandler(source.id, source.pipelineId);
		}
	}

	extraCanvasClickActionHandler(source) {
		// TODO - Logging causes the entire canvas to be refreshed. This can cause
		// problems if the click action handler is called while common-canvas is
		// in the middle of processing an event. Preferably, common-canvas should be
		//  fixed to only issue a click action after it has finished all processing
		// or logging in the test harness should be refactored to not cause the
		// canvas to refresh.
		// this.log("extraCanvasClickActionHandler()", source);
		if (source.objectType === "node" &&
			((this.state.selectedDragWithoutSelect &&
				source.clickType === "SINGLE_CLICK" &&
				this.canvasController2.getSelectedObjectIds().length === 1) ||
				(!this.state.selectedDragWithoutSelect &&
					source.clickType === "DOUBLE_CLICK"))) {
			this.editNodeHandler(source.id, source.pipelineId, true);
		}
	}

	applyPropertyChanges(form, appData, additionalInfo, undoInfo, uiProperties) {
		const data = {
			form: form,
			appData: appData,
			messages: additionalInfo.messages,
			title: additionalInfo.title,
			uiProperties: uiProperties
		};
		this.log("applyPropertyChanges()", data);

		if (appData && appData.nodeId) {
			const currentEditorNodeId = (appData.inExtraCanvas) ? this.currentEditorId2 : this.currentEditorId;
			const canvasController = (appData.inExtraCanvas) ? this.canvasController2 : this.canvasController;
			const propertiesController = (appData.inExtraCanvas) ? this.propertiesController2 : this.propertiesController;

			// store parameters in case properties were opened from canvas
			canvasController.setNodeParameters(appData.nodeId, form, appData.pipelineId);
			canvasController.setNodeLabel(appData.nodeId, additionalInfo.title, appData.pipelineId);
			canvasController.setNodeMessages(appData.nodeId, additionalInfo.messages, appData.pipelineId);
			canvasController.setNodeUiParameters(appData.nodeId, uiProperties, appData.pipelineId);


			// set notification message if errors/warnings
			this.setFlowNotificationMessages();

			// undo/redo was clicked so reapply settings
			if (appData.nodeId === currentEditorNodeId) {
				propertiesController.setPropertyValues(undoInfo.properties);
				propertiesController.setErrorMessages(undoInfo.messages);
				propertiesController.setTitle(additionalInfo.title);
			}
		}
	}

	customHeaderHandler(propertyId) {
		if (propertyId.name === "code") {
			return (
				<Button
					kind="ghost"
					renderIcon={Code}
					size="sm"
				>
					Test
				</Button>
			);
		}
		return null;
	}

	buttonHandler(data) {
		this.log("buttonHandler()", data);

		if (data.propertyId.name === "job-editor-terminal-outputs-table") {
			this.propertiesController.updatePropertyValue({ name: "job-editor-terminal-outputs-error" }, true, false);
		}

		// Trigger conditions to show an error
		if (data.propertyId.name === "readonlyTableError") {
			this.propertiesController.validateInput(data.propertyId);
		}

		// Test custom table button in structureTable_paramDef
		const propertyId = { "name": "structuretableCustomIconButtons" };
		if (data.type === "custom_button" && data.propertyId.name === propertyId.name && data.buttonId === "icon_button_4") {
			const testButtonEnabled = this.propertiesController.getTableButtonEnabled(propertyId, "icon_button_2") || false;
			this.propertiesController.setTableButtonEnabled(propertyId, "icon_button_2", !testButtonEnabled);
		}
	}

	buttonIconHandler(data, callbackIcon) {
		// handle custom buttons icon
		if (data.type === "customButtonIcon") {
			callbackIcon(<Edit size={32} />);
		} else if (data.type === "actionButtonIcon") { // handle icons for action button according to the actionId
			let iconComponent = null;
			const actionId = data.buttonId;
			switch (actionId) {
			case "iconButton":
				iconComponent = Launch;
				break;
			case "increment1":
				iconComponent = <Add />;
				break;
			case "dm-update":
				iconComponent = <Restart />;
				break;
			default:
				iconComponent = null;
			}
			callbackIcon(iconComponent);
		} else if (data.type === "customDataTypeIcon") { // custom icon from consumer app for custom data type
			let dataIcon = null;
			const dataType = data.dataType;
			switch (dataType) {
			case "vectorType":
				dataIcon = <SelectWindow />;
				break;
			case "customType":
				dataIcon = <TextScale />;
				break;
			default:
				dataIcon = <Help />;
			}
			callbackIcon(dataIcon);
		}
	}

	propertyIconHandler(data, callbackIcon) {
		const { iconSwitch } = this.state;
		if (iconSwitch === true && data.propertyId.name === "oneofselect" && data.enumValue === "orange") {
			callbackIcon(<Password />);
		} else {
			callbackIcon(null);
		}
	}

	filterItemsHandler(data, list) {
		if (data.propertyId.name === "oneofselect_custom_value") {
			return list?.item?.label?.toLowerCase().startsWith(list?.inputValue?.toLowerCase());
		}
		return list?.item?.label?.toLowerCase().includes(list?.inputValue?.toLowerCase()); // default- filter if label includes input
	}

	validationHandler(controller, propertyId, value, appData, callback) {
		const response = {
			type: "error",
			text: "Error validating expression"
		};
		if (this.currentValidation === "error") {
			response.type = "success";
			response.text = "Expression validate";

		}
		this.currentValidation = response.type;
		setTimeout(() => {
			callback(response);
		}, 2000);
	}

	titleChangeHandler(title, callbackFunction) {
		// If Title is valid. No need to send anything in callbackFunction
		if (title.length > 15) {
			callbackFunction({ type: "error", message: "Only 15 characters are allowed in title." });
		} else if (title.length > 10 && title.length <= 15) {
			callbackFunction({
				type: "warning",
				message: "Title exceeds 10 characters. This is a warning message. There is no restriction on message length. Height is adjusted for multi-line messages."
			});
		}
	}

	helpClickHandler(nodeTypeId, helpData, appData) {
		this.log("helpClickHandler()", { nodeTypeId, helpData, appData });
	}

	// To show link in tooltip
	tooltipLinkHandler(link) {
		if (link.id && isEqual(link.propertyId, { name: "number" })) {
			return { url: "https://www.google.com/", label: "More info" };
		} else if (link.id && isEqual(link.propertyId, { name: "weather" })) {
			return { url: "https://www.yahoo.com/", label: "Learn more" };
		} else if (link.id && isEqual(link.propertyId, { name: "checkbox" })) {
			return { url: "https://www.google.com/", label: "Link in checkbox" };
		} else if (link.id && isEqual(link.propertyId, { name: "increment-action-panel" })) {
			return { url: "https://www.google.com/", label: "Link in action panel" };
		} else if (link.id && isEqual(link.propertyId, { name: "action-buttons-panel" })) {
			return { url: "https://www.google.com/", label: "Link in action buttons panel" };
		}
		return {};
	}

	contextMenuHandler(source, defaultMenu) {
		let defMenu = defaultMenu;
		// Add custom menu items at proper positions: open, preview & execute
		if (source.type === "node" &&
				(source.selectedObjectIds.length === 1 ||
					this.canvasController.isContextToolbarForNonSelectedObj(source))) {
			defMenu.unshift({ action: "editNode", label: this.getLabel("node_editNode", "CMI: Open") });
			defMenu.splice(2, 0, { action: "previewNode", label: this.getLabel("node_previewNode", "CMI: Preview") });
			defMenu.splice(8, 0, { action: "executeNode", label: this.getLabel("node_executeNode", "CMI: Execute") });
			defMenu.splice(9, 0, { divider: true });
		}
		// Add custom menu items validate flow and stream properties if source is canvas
		if (source.type === "canvas") {
			defMenu = defMenu.concat([{ action: "streamProperties", label: this.getLabel("canvas_streamProperties", "CMI: Options") }]);

		} else if (source.type === "input_port") {
			const portName = source.port.label ? source.port.label : source.port.id;
			defMenu = defMenu.concat({ action: "inputPortAction", label: this.getLabel("canvas_inputPortAction", "CMI: Input Port action for '" + portName + "'") });

		} else if (source.type === "output_port") {
			const portName = source.port.label ? source.port.label : source.port.id;
			defMenu = defMenu.concat({ action: "outputPortAction", label: this.getLabel("canvas_outputPortAction", "CMI: Output Port action for '" + portName + "'") });
		}
		return defMenu;
	}

	beforeEditActionHandler(cmndData, command) {
		const data = cmndData;
		const testAsyncExecution = false; // Set to true to test asynchronous activity

		switch (data.editType) {
		case "editComment": {
			// Uncomment to play with setting the command data.
			// 	data.content += " -- Added text";
			break;
		}
		case "createSuperNodeExternal":
		case "convertSuperNodeLocalToExternal": {
			// This code simulates some asynchronous activity by the host app.
			if (testAsyncExecution) {
				setTimeout(function(inData, app) {
					inData.externalUrl = "external-flow-url-" + Date.now();
					inData.externalPipelineFlowId = "external-pipeline-flow-id-" + Date.now();
					app.canvasController.editAction(inData);
				}, 2000, data, this);
				return null;
			}

			data.externalUrl = "external-flow-url-" + Date.now();
			data.externalPipelineFlowId = "external-pipeline-flow-id-" + Date.now();
			break;
		}
		case "loadPipelineFlow":
		case "expandSuperNodeInPlace":
		case "displaySubPipeline":
		case "deconstructSuperNode":
		case "convertSuperNodeExternalToLocal": {
			if (data.externalPipelineFlowLoad) {
				// This code simulates some asynchronous activity by the host app.
				if (testAsyncExecution) {
					setTimeout(function(inData, app) {
						inData.externalPipelineFlow = app.externalPipelineFlows[inData.externalUrl];
						app.canvasController.editAction(inData);
					}, 2000, data, this);
					return null;
				}

				data.externalPipelineFlow = this.externalPipelineFlows[data.externalUrl];
			}
			break;
		}
		case "deleteSelectedObjects": {
			data.selectedObjects.forEach((so) => {
				if (so.type === "super_node" && so.subflow_ref.url) {
					// App needs to make decision here if this command deletes the
					// external pipeline flow in the repository.
					window.alert("Delete external pipeline flow: " + so.subflow_ref.url);
				}
			});
			break;
		}
		case "undo": {
			if (command && command.data &&
				command.data.editType === "convertSuperNodeExternalToLocal") {
				// App needs to make decision here if this command deletes the
				// external pipeline flow in the repository.
				window.alert("Reinstate external pipeline flow.");
			}
			break;
		}
		default:
		}

		return data;
	}

	editActionHandler(data, command, inExtraCanvas) {
		let canvasController = this.canvasController;

		if (inExtraCanvas) {
			canvasController = this.canvasController2;
		}

		switch (data.editType) {
		case "commentsHide": {
			this.canvasController.hideComments();
			break;
		}
		case "commentsShow": {
			this.canvasController.showComments();
			break;
		}
		case "displaySubPipeline":
		case "displayPreviousPipeline": {
			this.setFlowNotificationMessages();
			this.setBreadcrumbsDefinition();
			break;
		}
		case "createTestHarnessNode": {
			const nodeTemplate = canvasController.getPaletteNode(data.op);
			if (nodeTemplate) {
				const convertedTemplate = canvasController.convertNodeTemplate(nodeTemplate);
				const action = {
					editType: "createNode",
					nodeTemplate: convertedTemplate,
					pipelineId: data.pipelineId,
					offsetX: data.offsetX,
					offsetY: data.offsetY
				};

				canvasController.editActionHandler(action);
			} else {
				window.alert("A palette node could not be found for the dropped object. Load the 'modelerPalette.json' file and try again.");
			}
			break;
		}
		case "createFromExternalObject": {
			const nodeTemplate = canvasController.getPaletteNode("variablefile");
			if (nodeTemplate) {
				const convertedTemplate = canvasController.convertNodeTemplate(nodeTemplate);
				convertedTemplate.label = data.dataTransfer.files[0].name;
				const action = {
					editType: "createNode",
					nodeTemplate: convertedTemplate,
					pipelineId: data.pipelineId,
					offsetX: data.offsetX,
					offsetY: data.offsetY
				};
				canvasController.editActionHandler(action);
			} else {
				window.alert("A palette node could not be found for the dropped object. Load the 'modelerPalette.json' file and try again.");
			}
			break;
		}
		case "editNode": {
			this.editNodeHandler(data.targetObject.id, data.pipelineId, inExtraCanvas);
			break;
		}
		case "createSuperNodeExternal":
		case "convertSuperNodeLocalToExternal": {
			this.externalPipelineFlows[data.externalUrl] =
				this.canvasController.getExternalPipelineFlow(data.externalUrl);
			break;
		}
		case "undo":
		case "redo": {
			if (get(command, "data.editType") === "displaySubPipeline") {
				this.setBreadcrumbsDefinition();
			}
			break;
		}
		default: {
			// Do nothing
		}
		}

		this.log("editActionHandler(): " + data.editType, data);
	}

	extraCanvasEditActionHandler(data, command) {
		this.editActionHandler(data, command, true);
	}

	decorationActionHandler(object, id, pipelineId) {
		this.log("decorationHandler() Decoration ID = " + id, id, "Object ID = " + object.id + " pipeline ID = " + pipelineId);
		if (id === "supernodeZoomIn") {
			this.refreshContent("this.state.stream.id", "node.subDiagramId");
		}
	}

	decorationHandler(node) {
		var decorators = [];

		if (node.subDiagramId) {
			decorators.push({
				className: "supernode-zoom-in",
				position: "top-left",
				actionHandler: this.decorationAction.bind(this, node, "supernodeZoomIn")
			});
		}

		if (node.cacheState !== "disabled") {
			decorators.push({
				className: "cache-" + node.cacheState,
				position: "top-right"
			});
		}
		return decorators;
	}

	editNodeHandler(nodeId, activePipelineId, inExtraCanvas) {
		this.log("action: editNode", nodeId);
		const canvasController = (inExtraCanvas) ? this.canvasController2 : this.canvasController;
		const currentEditorNodeId = (inExtraCanvas) ? this.currentEditorId2 : this.currentEditorId;
		const commonPropertiesRef = (inExtraCanvas) ? this.CommonProperties2 : this.CommonProperties;
		if (nodeId && currentEditorNodeId !== nodeId) {
			// apply properties from previous node if node selection has changed w/o closing editor
			if (currentEditorNodeId && canvasController.getNode(currentEditorNodeId, activePipelineId)) {
				commonPropertiesRef.applyPropertiesEditing(false);
			}
			if (inExtraCanvas) {
				this.currentEditorId2 = nodeId;
			} else {
				this.currentEditorId = nodeId;
			}
			// currentEditorNodeId = nodeId; // set new node
			const appData = { nodeId: nodeId, inExtraCanvas: inExtraCanvas, pipelineId: activePipelineId };
			this.getNodeForm(nodeId, activePipelineId, canvasController, (properties) => {
				const messages = canvasController.getNodeMessages(nodeId, activePipelineId);
				const additionalComponents = this.state.displayAdditionalComponents ? { "toggle-panel": <AddtlCmptsTest /> } : properties.additionalComponents;
				const expressionInfo = this.state.expressionBuilder ? ExpressionInfo : null;
				const propsInfo = {
					title: <FormattedMessage id={"dialog.nodePropertiesTitle"} />,
					messages: messages,
					parameterDef: properties,
					appData: appData,
					additionalComponents: additionalComponents,
					expressionInfo: expressionInfo,
					initialEditorSize: this.state.initialEditorSize
				};

				if (inExtraCanvas) {
					this.setState({ showPropertiesDialog2: true, propertiesInfo2: propsInfo });
				} else {
					this.setState({ showPropertiesDialog: true, propertiesInfo: propsInfo });
				}
			});
		}
	}

	selectionChangeHandler(data) {
		this.log("selectionChangeHandler", data);
		// apply properties from previous node if node selection has to more than one node
		if (this.currentEditorId) {
			// don't apply changes if node has been removed
			if (this.canvasController.getNode(this.currentEditorId, data.selectedPipelineId) &&
				this.CommonProperties) {
				this.CommonProperties.applyPropertiesEditing(false);
			}
			this.setState({ showPropertiesDialog: false });
			this.currentEditorId = null;
		}
	}

	selectionChangeHandler2(data) {
		this.log("selectionChangeHandler2", data);
		// apply properties from previous node if node selection has to more than one node
		if (this.currentEditorId2) {
			// don't apply changes if node has been removed
			if (this.canvasController2.getNode(this.currentEditorId2, data.selectedPipelineId) &&
				this.CommonProperties2) {
				this.CommonProperties2.applyPropertiesEditing(false);
			}
			this.setState({ showPropertiesDialog2: false });
			this.currentEditorId2 = null;
		}
	}

	// The layout handler can be modified to provide node layout overrides
	// while testing and debugging.
	layoutHandler() {
		return {};
	}

	tipHandler(tipType, data) {
		if (tipType === "tipTypeLink") {
			let sourceString = "";
			let targetString = "";
			if (data.link.type === "commentLink") {
				sourceString = "comment";
				targetString = data.link.trgNode.label;

			} else if (data.link.type === "associationLink") {
				sourceString = data.link.srcObj.label;
				targetString = data.link.trgNode.label;

			} else {
				sourceString = "detached source";
				if (data.link.srcObj && data.link.srcObj.outputs) {
					const srcPort = !data.link.srcObj.outputs ? null : data.link.srcObj.outputs.find(function(port) {
						return port.id === data.link.srcNodePortId;
					});
					sourceString = `'${data.link.srcObj.label}'` + (srcPort && srcPort.label ? `, port '${srcPort.label}'` : "");
				}

				targetString = "detached target";
				if (data.link.trgNode && data.link.trgNode.inputs) {
					const trgPort = data.link.trgNode.inputs.find(function(port) {
						return port.id === data.link.trgNodePortId;
					});
					targetString = `'${data.link.trgNode.label}'` + (trgPort && trgPort.label ? `, port '${trgPort.label}'` : "");
				}
			}

			return `Link from ${sourceString} to ${targetString}`;

		} else if (tipType === "tipTypeStateTag") {
			if (this.state.selectedStateTagTip) {
				return this.state.selectedStateTagTip;
			}
		}
		return null;
	}

	actionLabelHandler(action) {
		// Override undo/redo tooltip message for cut operations.
		if (action.data.editType === "cut") {
			return "Cut selected objects";
		}
		return null;
	}

	// Set custom label for "Save properties" action
	propertiesActionLabelHandler() {
		return "Save properties custom label";
	}

	// Handler for panel title labels
	panelTitleHandler({ panelId, label }) {
		if (panelId === "TwistyPanel2") {
			const labelText = this.state.twistyLabelText;
			const iconType = this.state.twistyLabelIcon;

			if (labelText) {
				let icon = null;
				if (iconType === "warning") {
					icon = <WarningFilled />;
				} else if (iconType === "error") {
					icon = <ErrorFilled />;
				}

				return (<div className="harness-custom-twisty-title">
					{label}
					<div className={classNames("harness-twisty-sub-title", iconType)}>
						{icon}
						<span>{labelText}</span>
					</div>
				</div>);
			}
		}
		return null;
	}

	refreshContent(streamId, diagramId) {
		this.log("refreshContent()");
	}

	// common-properties
	openPropertiesEditorDialog() {
		var properties = this.state.propertiesJson;
		const additionalComponents = this.state.displayAdditionalComponents ? { "toggle-panel": <AddtlCmptsTest /> } : properties.additionalComponents;
		const expressionInfo = this.state.expressionBuilder ? ExpressionInfo : null;
		const propsInfo = {
			title: <FormattedMessage id={"dialog.nodePropertiesTitle"} />,
			parameterDef: properties,
			additionalComponents: additionalComponents,
			expressionInfo: expressionInfo,
			initialEditorSize: this.state.initialEditorSize,
			id: uuid4()
		};

		this.setState({ showPropertiesDialog: true, propertiesInfo: propsInfo });
	}

	closePropertiesEditorDialog() {
		this.currentEditorId = null;
		this.canvasController.setSelections([]); // clear selection
		this.setState({ showPropertiesDialog: false, propertiesInfo: {} });
	}

	closePropertiesEditorDialog2() {
		this.currentEditorId2 = null;
		this.canvasController2.setSelections([]); // clear selection
		this.setState({ showPropertiesDialog2: false, propertiesInfo2: {} });
	}

	validateProperties() {
		if (this.propertiesController) {
			this.propertiesController.validatePropertiesValues();
		}
		if (this.propertiesController2) {
			this.propertiesController2.validatePropertiesValues();
		}
	}

	handleEmptyCanvasLinkClick() {
		window.alert("Sorry the tour is not included with the test harness. :-( But " +
			"this is a good example of how a host app could add their own link to " +
			"the empty canvas objects!");
	}

	propertiesControllerHandler(propertiesController) {
		this.log("propertiesControllerHandler()");
		this.propertiesController = propertiesController;
		this.propertiesController.setCommandStack(this.canvasController.getCommandStack());
	}

	propertiesControllerHandler2(propertiesController) {
		this.log("propertiesControllerHandler2()");
		this.propertiesController2 = propertiesController;
		this.propertiesController2.setCommandStack(this.canvasController2.getCommandStack());
	}

	propertyListener(data) {
		// This is an empty callback.  Logging creates a performance issue.
	}

	propertyActionHandler(actionId, appData, data) {
		const propertiesController = (appData && appData.inExtraCanvas) ? this.propertiesController2 : this.propertiesController;

		if (actionId === "openTearsheet") {
			propertiesController.setActiveTearsheet(data.tearsheet_ref);
		}
		if (actionId === "multiselect-update") {
			const propertyId = { name: data.parameter_ref };
			propertiesController.updatePropertyValue(propertyId, ["red", "orange"]);
		}
		if (actionId === "increment") {
			const propertyId = { name: data.parameter_ref };
			let value = propertiesController.getPropertyValue(propertyId);
			propertiesController.updatePropertyValue(propertyId, value += 1);
		}
		if (actionId === "decrement") {
			const propertyId = { name: data.parameter_ref };
			let value = propertiesController.getPropertyValue(propertyId);
			propertiesController.updatePropertyValue(propertyId, value -= 1);
		}
		if (actionId === "iconButton") {
			const propertyId = { name: data.parameter_ref };
			const value = data.icon;
			propertiesController.updatePropertyValue(propertyId, value);
		}
		if (actionId === "dm-update") {
			const dm = propertiesController.getDatasetMetadata();
			// Add field to the first schema
			const newFieldName = "Added Field " + (dm[0].fields.length);
			const newField = {
				"name": newFieldName,
				"type": "string",
				"metadata": {
					"description": "",
					"measure": "discrete",
					"modeling_role": "target"
				}
			};
			dm[0].fields.push(newField);
			propertiesController.setDatasetMetadata(dm);
		}
		if (actionId === "summer") {
			const propertyId = { name: data.parameter_ref };
			propertiesController.updatePropertyValue(propertyId, "Summer: hot, sunny");
		}
		if (actionId === "winter") {
			const propertyId = { name: data.parameter_ref };
			propertiesController.updatePropertyValue(propertyId, "Winter: cold, snowy");
		}
		if (actionId === "fall") {
			const propertyId = { name: data.parameter_ref };
			propertiesController.updatePropertyValue(propertyId, "Fall: cool, frosty");
		}
		if (actionId === "spring") {
			const propertyId = { name: data.parameter_ref };
			propertiesController.updatePropertyValue(propertyId, "Spring: mild, rainy");
		}
		if (actionId === "moon") {
			const propertyId = { name: data.parameter_ref };
			let value = propertiesController.getPropertyValue(propertyId);
			switch (value) {
			case "Full":
				value = "Waning";
				break;
			case "Waning":
				value = "New";
				break;
			case "New":
				value = "Waxing";
				break;
			default:
				value = "Full";
			}
			propertiesController.updatePropertyValue(propertyId, value);
		}
		if (actionId === "meteor") {
			const propertyId = { name: data.parameter_ref };
			let value = propertiesController.getPropertyValue(propertyId);
			switch (value) {
			case "Perseids":
				value = "Orionids";
				break;
			case "Orionids":
				value = "Leonids";
				break;
			case "Leonids":
				value = "Geminids";
				break;
			case "Geminids":
				value = "Lyrids";
				break;

			default:
				value = "Perseids";
			}
			propertiesController.updatePropertyValue(propertyId, value);
		}
		if (actionId === "currency") {
			const propertyId = { name: data.parameter_ref };
			let value = propertiesController.getPropertyValue(propertyId);
			switch (value) {
			case "Dollar":
				value = "Euro";
				break;
			case "Euro":
				value = "Rupees";
				break;
			default:
				value = "Dollar";
			}
			propertiesController.updatePropertyValue(propertyId, value);
		}
		if (actionId === "image_cond_disable" || actionId === "button_cond_disable") {
			const propertyId = { name: data.parameter_ref };
			let value = propertiesController.getPropertyValue(propertyId);
			if (value === "The disable action has been pressed.") {
				value = "The disable action has been pressed once more.";
			} else {
				value = "The disable action has been pressed.";
			}
			propertiesController.updatePropertyValue(propertyId, value);
		}
		if (actionId === "submitTwistyTitleLabel") {
			// Get the current values from the properties controller and save to state
			const labelText = propertiesController.getPropertyValue({ name: "twistyLabelInput" });
			const iconType = propertiesController.getPropertyValue({ name: "twistyLabelIcon" });
			this.setState({
				twistyLabelText: labelText,
				twistyLabelIcon: iconType
			});
		}


		this.log("propertyActionHandler() " + actionId);
	}

	getCommonProperties() {
		if (isEmpty(this.state.propertiesInfo)) {
			return null;
		}

		const propertiesConfig = this.getPropertiesConfig();

		const callbacks = {
			controllerHandler: this.propertiesControllerHandler,
			propertyListener: this.propertyListener,
			actionHandler: this.propertyActionHandler,
			applyPropertyChanges: this.applyPropertyChanges,
			closePropertiesDialog: this.closePropertiesEditorDialog,
			helpClickHandler: this.helpClickHandler,
			customHeaderHandler: this.customHeaderHandler,
			buttonHandler: this.buttonHandler,
			buttonIconHandler: this.buttonIconHandler,
			titleChangeHandler: this.titleChangeHandler,
			propertiesActionLabelHandler: this.propertiesActionLabelHandler,
			tooltipLinkHandler: this.tooltipLinkHandler,
			propertyIconHandler: this.propertyIconHandler,
			filterItemsHandler: this.filterItemsHandler,
			panelTitleHandler: this.panelTitleHandler
		};
		if (this.state.propertiesValidationHandler) {
			callbacks.validationHandler = this.validationHandler;
		}

		const commonProperties = (
			<CommonProperties
				ref={(instance) => {
					this.CommonProperties = instance;
				}}
				propertiesInfo={this.state.propertiesInfo}
				propertiesConfig={propertiesConfig}
				customPanels={[CustomSliderPanel, CustomTogglePanel, CustomTogglePanel2,
					CustomButtonPanel, CustomDatasetsPanel, EMMeansPanel, FixedEffectsPanel,
					RandomEffectsPanel, CustomSubjectsPanel]}
				callbacks={callbacks}
				customControls={[CustomToggleControl, CustomTableControl, CustomFlexibleTableControl, CustomEmmeansDroplist]}
				customConditionOps={[CustomOpMax, CustomNonEmptyListLessThan, CustomOpSyntaxCheck, CustomOpFilterKeys, CustomOpFilterDuplicates, CustomRequiredColumn, CustomTableUniqueValue]}
				customActions={[CustomOverflowAction]}
				light={this.state.light}
			/>);

		return commonProperties;
	}

	getCommonProperties2() {
		if (isEmpty(this.state.propertiesInfo2)) {
			return null;
		}

		const propertiesConfig = this.getPropertiesConfig();

		const callbacks2 = {
			controllerHandler: this.propertiesControllerHandler2,
			propertyListener: this.propertyListener,
			actionHandler: this.propertyActionHandler,
			applyPropertyChanges: this.applyPropertyChanges,
			closePropertiesDialog: this.closePropertiesEditorDialog2,
			helpClickHandler: this.helpClickHandler
		};

		const commonProperties2 = (
			<CommonProperties
				ref={(instance) => {
					this.CommonProperties2 = instance;
				}}
				propertiesInfo={this.state.propertiesInfo2}
				propertiesConfig={propertiesConfig}
				customPanels={[CustomSliderPanel, CustomTogglePanel, CustomTogglePanel2, CustomButtonPanel, CustomDatasetsPanel,
					EMMeansPanel, FixedEffectsPanel, RandomEffectsPanel, CustomSubjectsPanel]}
				callbacks={callbacks2}
				customControls={[CustomToggleControl, CustomTableControl, CustomEmmeansDroplist]}
				customConditionOps={[CustomOpMax, CustomOpSyntaxCheck]}
				customActions={[CustomOverflowAction]}
				light={this.state.light}
			/>);

		return commonProperties2;
	}

	getPropertiesConfig() {
		let returnValueFilters = this.state.returnValueFiltering;
		try {
			returnValueFilters = JSON.parse(this.state.returnValueFiltering);
		} catch (ex) {
			console.error(ex);
		}

		return {
			containerType: this.state.propertiesContainerType === PROPERTIES_FLYOUT ? CUSTOM : this.state.propertiesContainerType,
			rightFlyout: this.state.propertiesContainerType === PROPERTIES_FLYOUT,
			categoryView: this.state.categoryView,
			schemaValidation: this.state.propertiesSchemaValidation,
			applyPropertiesWithoutEdit: this.state.applyPropertiesWithoutEdit,
			applyOnBlur: this.state.applyOnBlur,
			convertValueDataTypes: this.state.convertValueDataTypes,
			disableSaveOnRequiredErrors: this.state.disableSaveOnRequiredErrors,
			trimSpaces: this.state.trimSpaces,
			heading: this.state.heading,
			showHeadingDesc: this.state.showHeadingDesc,
			showRequiredIndicator: this.state.showRequiredIndicator,
			showAlertsTab: this.state.showAlertsTab,
			enableResize: this.state.enableResize,
			conditionHiddenPropertyHandling: this.state.conditionHiddenPropertyHandling,
			conditionDisabledPropertyHandling: this.state.conditionDisabledPropertyHandling,
			returnValueFiltering: returnValueFilters,
			maxLengthForMultiLineControls: this.state.maxLengthForMultiLineControls,
			maxLengthForSingleLineControls: this.state.maxLengthForSingleLineControls,
			showCharacterCounter: this.state.showCharacterCounter,
			locale: this.locale,
			iconSwitch: this.state.iconSwitch,
			enableTanstackTable: this.state.enableTanstackTable,
			cspNonce: window.__CSP_NONCE__
		};
	}

	getCanvasConfig() {
		const canvasConfig = {
			enableFocusOnMount: true,
			enableInteractionType: this.state.selectedInteractionType,
			enableSnapToGridType: this.state.selectedSnapToGridType,
			enableSnapToGridX: this.state.enteredSnapToGridX,
			enableSnapToGridY: this.state.enteredSnapToGridY,
			enableLayoutLibrary: this.state.selectedLayoutLibrary,
			enableNodeFormatType: this.state.selectedNodeFormatType,
			enableImageDisplay: this.state.selectedImageDisplay,
			enableLinkType: this.state.selectedLinkType,
			enableLinkMethod: this.state.selectedLinkMethod,
			enableLinkDirection: this.state.selectedLinkDirection,
			enableAssocLinkType: this.state.selectedAssocLinkType,
			enableParentClass: "",
			enableHighlightNodeOnNewLinkDrag: this.state.selectedHighlightNodeOnNewLinkDrag,
			enableHighlightUnavailableNodes: this.state.selectedHighlightUnavailableNodes,
			enableExternalPipelineFlows: this.state.selectedExternalPipelineFlows,
			enableEditingActions: this.state.selectedEditingActions,
			enableInternalObjectModel: this.state.selectedInternalObjectModel,
			enableDragWithoutSelect: this.state.selectedDragWithoutSelect,
			enableLinkSelection: this.state.selectedLinkSelection,
			enableLinkReplaceOnNewConnection: this.state.selectedLinkReplaceOnNewConnection,
			enableSplitLinkDroppedOnNode: this.state.selectedSplitLinkDroppedOnNode,
			enableRaiseLinksToTopOnHover: this.state.selectedRaiseLinksToTopOnHover,
			enableStraightLinksAsFreeform: this.state.selectedStraightLinksAsFreeform,
			enableSelfRefLinks: this.state.selectedSelfRefLinks,
			enableAssocLinkCreation: this.state.selectedAssocLinkCreation,
			enableMarkdownInComments: this.state.selectedMarkdownInComments,
			enableMarkdownHTML: this.state.selectedMarkdownHTML,
			enableWYSIWYGComments: this.state.selectedWYSIWYGComments,
			enableMoveNodesInComment: this.state.selectedMoveNodesInComment,
			enableContextToolbar: this.state.selectedContextToolbar,
			enablePaletteLayout: this.state.selectedPaletteLayout,
			enablePaletteHeader: this.state.selectedPaletteHeader ? this.paletteHeader : null,
			enableStateTag: this.state.selectedStateTag,
			enableToolbarLayout: this.state.selectedToolbarLayout,
			enableResizableNodes: this.state.selectedResizableNodes,
			enableInsertNodeDroppedOnLink: this.state.selectedInsertNodeDroppedOnLink,
			enableMoveNodesOnSupernodeResize: this.state.selectedMoveNodesOnSupernodeResize,
			enableRaiseNodesToTopOnHover: this.state.selectedRaiseNodesToTopOnHover,
			enablePositionNodeOnRightFlyoutOpen: this.state.selectedPositionNodeOnRightFlyoutOpen,
			enableAutoLinkOnlyFromSelNodes: this.state.selectedAutoLinkOnlyFromSelNodes,
			enableSingleClickAddFromPalette: this.state.selectedSingleClickAddFromPalette,
			enableKeyboardNavigation: this.state.selectedKeyboardNavigation,
			enableBrowserEditMenu: this.state.selectedBrowserEditMenu,
			tipConfig: this.state.selectedTipConfig,
			schemaValidation: this.state.selectedSchemaValidation,
			enableNarrowPalette: this.state.selectedNarrowPalette,
			enableDisplayFullLabelOnHover: this.state.selectedDisplayFullLabelOnHover,
			enableBoundingRectangles: this.state.selectedBoundingRectangles,
			enableCanvasUnderlay: this.state.selectedCanvasUnderlay,
			enableDropZoneOnExternalDrag: this.state.selectedDropZoneOnExternalDrag,
			enableLeftFlyoutUnderToolbar: this.state.selectedLeftFlyoutUnderToolbar,
			enableRightFlyoutUnderToolbar: this.state.selectedRightFlyoutUnderToolbar,
			enableRightFlyoutDragToResize: this.state.selectedRightFlyoutDragToResize,
			enablePanIntoViewOnOpen: this.state.selectedPanIntoViewOnOpen,
			dropZoneCanvasContent: this.state.selectedDisplayCustomizedDropZoneContent ? this.dropZoneCanvasDiv : null,
			emptyCanvasContent: this.state.selectedDisplayCustomizedEmptyCanvasContent ? this.emptyCanvasDiv : null,
			enableSaveZoom: this.state.selectedSaveZoom,
			enableZoomIntoSubFlows: this.state.selectedZoomIntoSubFlows,
			enableSingleOutputPortDisplay: this.state.selectedSingleOutputPortDisplay,
			enableNodeLayout: this.state.selectedNodeLayout,
			enableCanvasLayout: {
				displayGridType: this.state.selectedDisplayGridType,
				displayGridMajorX: this.state.enteredMajorGridX,
				displayGridMajorY: this.state.enteredMajorGridY,
				displayGridMinorX: this.state.enteredMinorGridX,
				displayGridMinorY: this.state.enteredMinorGridY,
				...this.state.selectedCanvasLayout,
				elkLayout: {
					root: {
						"elk.layered.nodePlacement.strategy": this.state.elkLayeredStrategy
					}
				}
			},
			enableLinksOverNodes: this.state.selectedLinksOverNodes
		};

		return canvasConfig;
	}

	getCanvasConfig2() {
		const canvasConfig2 = {
			enableInteractionType: this.state.selectedInteractionType,
			enableNodeFormatType: this.state.selectedNodeFormatType,
			enableLinkType: this.state.selectedLinkType,
			enableParentClass: "",
			enableInternalObjectModel: this.state.selectedInternalObjectModel,
			enableDragWithoutSelect: this.state.selectedDragWithoutSelect,
			enablePaletteLayout: this.state.selectedPaletteLayout,
			enableRightFlyoutDragToResize: this.state.selectedRightFlyoutDragToResize,
			selectedMoveNodesOnSupernodeResize: true,
			tipConfig: this.state.selectedTipConfig,
			schemaValidation: this.state.selectedSchemaValidation,
			enableBoundingRectangles: this.state.selectedBoundingRectangles,
			enableNarrowPalette: this.state.selectedNarrowPalette
		};

		return canvasConfig2;
	}

	getToolbarConfig() {
		let toolbarConfig = null;
		if (this.state.selectedToolbarType === TOOLBAR_TYPE_DEFAULT) {
			toolbarConfig = null;

		} else if (this.state.selectedToolbarType === TOOLBAR_TYPE_STANDARD_ACTIONS) {
			toolbarConfig = {
				leftBar: [
					{ action: "undo" },
					{ action: "redo" },
					{ action: "cut" },
					{ action: "copy" },
					{ action: "paste" },
					{ action: "createAutoComment" },
					{ action: "deleteSelectedObjects" },
					{ action: "arrangeHorizontally" },
					{ action: "arrangeVertically" },
				]
			};


		} else if (this.state.selectedToolbarType === TOOLBAR_TYPE_SUB_AREAS) {
			const subMenuTextSize = [
				{ action: "title", label: "Title", enable: true },
				{ action: "header", label: "Header", enable: true },
				{ action: "subheader", label: "Subheader", enable: true, isSelected: true },
				{ action: "body", label: "Body", enable: true }
			];

			const subMenuSize = [
				{ action: "increase", label: "Increase", enable: true, iconEnabled: (<Add size={32} />) },
				{ action: "decrease", label: "Decrease", enable: true, iconEnabled: (<Subtract size={32} />) }
			];

			const saveReloadTooltip =
					(<div>
						<br />
						<p style={ { fontSize: "12px" } } ><strong>jjennings</strong> saved the flow at 8:18AM.</p>
						<br />
						<ul>
							<li><p style={ { fontSize: "12px" } }><strong>Reload</strong> to view changes. Caution: you will lose your changes.</p></li>
							<li><p style={ { fontSize: "12px" } } ><strong>Save as</strong> to save your changes as a new flow</p></li>
						</ul>
						<br />
						<div style={ { display: "flex", justifyContent: "space-between" } }>
							<Button kind="secondary" size="sm" style={ { width: "30px", height: "10px", color: "lightblue" } }>Save</Button>
							<Button kind="danger" size="sm" style={ { width: "30px", height: "10px" } }>Reload</Button>
						</div>
					</div>);

			const notificationsData = {
				notifications: this.state.carbonNotifications,
				onDismissSingleNotification: this.dismissSingleNotification,
				onDismissAllNotifications: this.dismissAllNotifications
			};

			toolbarConfig = {
				leftBar: [
					{ action: "palette", label: "Palette", enable: true },
					{ divider: true },
					{ action: "stopit", label: "Stop", enable: true, incLabelWithIcon: "before", iconEnabled: (<StopFilledAlt size={32} />) },
					{ divider: true },
					{ action: "run", label: "Run", enable: true, iconEnabled: (<Play size={32} />) },
					{ divider: true },
					{ action: "cancel", label: "Cancel", enable: true, incLabelWithIcon: "label-only" },
					{ divider: true },
					{ action: "createAutoComment", label: "Markdown Comment", enable: true },
					{ divider: true },
					{ action: "deleteSelectedObjects", label: "Delete", enable: true },
					{ divider: true },
					{ action: "undo", label: "Undo", enable: true, purpose: "dual", subPanel: AppSettingsPanel, subPanelData: {} },
					{ action: "redo", label: "Redo", enable: true },
					{ divider: true },
					{ action: "settingspanel", iconEnabled: (<Settings />), label: "Settings", enable: true,
						subPanel: AppSettingsPanel, subPanelData: { saveData: (settings) => window.alert("Panel data received by application.\n" + settings) } },
					{ divider: true },
					{ action: "notifications-panel", iconEnabled: (<NotificationIcon size={32} />), label: "Notifications", enable: true,
						subPanel: NotificationsPanelWrapper, subPanelData: notificationsData },
					{ divider: true },
					{ action: "text-size-submenu", incLabelWithIcon: "after", iconEnabled: (<TextScale size={32} />), label: "Text Size", enable: true,
						subMenu: subMenuTextSize, closeSubAreaOnClick: true },
					{ divider: true },
					{ action: "size-submenu", iconEnabled: (<Scale size={32} />), label: "Size", enable: true, subMenu: subMenuSize },
					{ divider: true },
					{ action: "color-subpanel", iconEnabled: (<ColorPalette size={32} />), label: "Color picker", enable: true,
						subPanel: ColorPicker, subPanelData: { clickActionHandler: (color) => window.alert("Color selected = " + color) } },
					{ divider: true },
					{ action: "save", iconEnabled: (<Save size={32} />), label: "Save", enable: true, tooltip: saveReloadTooltip }
				],
				rightBar: [
					{ divider: true },
					{ action: "zoomIn", label: this.getLabel("toolbar.zoomIn"), enable: true },
					{ action: "zoomOut", label: this.getLabel("toolbar.zoomOut"), enable: true },
					{ action: "zoomToFit", label: this.getLabel("toolbar.zoomToFit"), enable: true }
				]
			};

		} else if (this.state.selectedToolbarType === TOOLBAR_TYPE_SINGLE_BAR) {
			toolbarConfig = [
				{ action: "palette", label: "Palette", enable: true },
				{ divider: true },
				{ action: "stopit", label: "Stop", enable: false, incLabelWithIcon: "before", iconEnabled: (<StopFilledAlt size={32} />) },
				{ action: "runSelection", label: "Run Selection", enable: true, incLabelWithIcon: "before", kind: "primary" },
				{ divider: true },
				{ action: "run", label: "Run", enable: true, iconEnabled: (<Play size={32} />) },
				{ divider: true },
				{ action: "undo", label: "Undo", enable: true },
				{ action: "redo", label: "Redo", enable: true },
				{ divider: true },
				{ action: "createAutoComment", label: "Add Comment", enable: true },
				(this.canvasController.isHidingComments()
					? { action: "commentsToggle", label: "Show comments", enable: true, iconEnabled: (<Chat size={32} />) }
					: { action: "commentsToggle", label: "Hide comments", enable: true, iconEnabled: (<ChatOff size={32} />) }
				),
				{ divider: true },
				{ action: "deleteSelectedObjects", label: "Delete", enable: true },
				{ divider: true },
				{ action: "arrangeHorizontally", label: "Arrange Horizontally", enable: true },
				{ action: "arrangeVertically", label: "Arrange Vertically", enable: true },
				{ divider: true },
				{ action: "mouse", iconEnabled: (<SelectWindow size={32} />), label: "Mouse", enable: true, isSelected: this.state.selectedInteractionType === "Mouse" },
				{ action: "trackpad", iconEnabled: (<TouchInteraction size={32} />), label: "Trackpad", enable: true, isSelected: this.state.selectedInteractionType === "Trackpad" },
				{ divider: true }
			];

		} else if (this.state.selectedToolbarType === TOOLBAR_TYPE_CUSTOMIZE_AUTO) {
			toolbarConfig = {
				leftBar: [
					{ action: "cut", label: "Cut" },
					{ action: "copy", label: "Copy" },
					{ action: "paste", label: "Paste" },
					{ divider: true },
					{ action: "undo", label: "Undo" },
					{ action: "redo", label: "Redo" },
					{ divider: true },
					{ action: "togglePalette",
						label: this.canvasController.isPaletteOpen() ? "Close Palette" : "Open Palette",
						iconEnabled: this.canvasController.isPaletteOpen() ? (<SubtractAlt />) : (<AddAlt />),
						incLabelWithIcon: "after"
					},
					{ divider: true },
					{ action: "toggleNotificationPanel", iconEnabled: (<NotificationIcon />) },
					{ divider: true },
					{ action: "deleteSelectedObjects", label: "Delete" },
					{ divider: true },
					{ action: "arrangeHorizontally", label: "Arrange Horizontally", enable: true },
					{ action: "arrangeVertically", label: "Arrange Vertically", enable: true },
					{ divider: true }
				]
			};

		} else if (this.state.selectedToolbarType === TOOLBAR_TYPE_BEFORE_AFTER) {
			toolbarConfig = {
				leftBar: [
					{ action: "before-enabled", incLabelWithIcon: "before", label: "Before - enabled", enable: true, iconEnabled: (<Edit size={32} />), iconDisabled: (<Edit size={32} />) },
					{ action: "before-disabled", incLabelWithIcon: "before", label: "Before - disabled", enable: false, iconEnabled: (<Edit size={32} />), iconDisabled: (<Edit size={32} />) },
					{ action: "after-enabled", incLabelWithIcon: "after", label: "After - enabled", enable: true, iconEnabled: (<Edit size={32} />), iconDisabled: (<Edit size={32} />) },
					{ action: "after-disabled", incLabelWithIcon: "after", label: "After - disabled", enable: false, iconEnabled: (<Edit size={32} />), iconDisabled: (<Edit size={32} />) },
				],
				rightBar: [
					{ divider: true },
					{ divider: true },
					{ action: "zoomIn", label: this.getLabel("toolbar.zoomIn"), enable: true },
					{ action: "zoomOut", label: this.getLabel("toolbar.zoomOut"), enable: true },
					{ action: "zoomToFit", label: this.getLabel("toolbar.zoomToFit"), enable: true }
				]
			};

		} else if (this.state.selectedToolbarType === TOOLBAR_TYPE_CUSTOM_RIGHT_SIDE) {
			toolbarConfig = {
				leftBar: [
				],
				rightBar: [
					{ action: "zoomIn", label: this.getLabel("toolbar.zoomIn"), enable: true },
					{ action: "zoomOut", label: this.getLabel("toolbar.zoomOut"), enable: true },
					{ action: "zoomToFit", label: this.getLabel("toolbar.zoomToFit"), enable: true },
					{ divider: true },
					{ action: "undo", label: "Undo", enable: true },
					{ action: "redo", label: "Redo", enable: true },
					{ divider: true },
					{ action: "cut", label: "Cut", enable: true },
					{ action: "copy", label: "Copy", enable: true },
					{ action: "paste", label: "Paste", enable: true },
					{ divider: true },
					{ action: "createAutoComment", label: "Add Comment", enable: true },
					{ action: "deleteSelectedObjects", label: "Delete", enable: true },
					{ divider: true },
					{ action: "arrangeHorizontally", label: "Arrange Horizontally", enable: true },
					{ action: "arrangeVertically", label: "Arrange Vertically", enable: true }
				]
			};

		} else if (this.state.selectedToolbarType === TOOLBAR_TYPE_CARBON_BUTTONS) {
			toolbarConfig = {
				leftBar: [
					{ action: "primary", label: "Primary", enable: true, incLabelWithIcon: "before", kind: "primary", iconEnabled: (<Edit size={32} />) },
					{ action: "danger", label: "Danger", enable: true, incLabelWithIcon: "before", kind: "danger", iconEnabled: (<Edit size={32} />) },
					{ action: "secondary", label: "Secondary", enable: true, incLabelWithIcon: "before", kind: "secondary", iconEnabled: (<Edit size={32} />) },
					{ action: "tertiary", label: "Tertiary", enable: true, incLabelWithIcon: "before", kind: "tertiary", iconEnabled: (<Edit size={32} />) },
					{ action: "ghost", label: "Ghost", enable: true, incLabelWithIcon: "before", kind: "ghost", iconEnabled: (<Edit size={32} />) },
					{ action: "default", label: "Default", enable: true, incLabelWithIcon: "before", iconEnabled: (<Edit size={32} />) },
				],
				rightBar: [
					{ action: "dis-primary", label: "Primary", enable: false, incLabelWithIcon: "before", kind: "primary", iconEnabled: (<Edit size={32} />) },
					{ action: "dis-danger", label: "Danger", enable: false, incLabelWithIcon: "before", kind: "danger", iconEnabled: (<Edit size={32} />) },
					{ action: "dis-secondary", label: "Secondary", enable: false, incLabelWithIcon: "before", kind: "secondary", iconEnabled: (<Edit size={32} />) },
					{ action: "dis-tertiary", label: "Tertiary", enable: false, incLabelWithIcon: "before", kind: "tertiary", iconEnabled: (<Edit size={32} />) },
					{ action: "dis-ghost", label: "Ghost", enable: false, incLabelWithIcon: "before", kind: "ghost", iconEnabled: (<Edit size={32} />) },
					{ action: "dis-default", label: "Default", enable: false, incLabelWithIcon: "before", iconEnabled: (<Edit size={32} />) },
				]
			};

		} else if (this.state.selectedToolbarType === TOOLBAR_TYPE_CUSTOM_ACTIONS) {
			const TextScale32 = React.forwardRef((props, ref) => <TextScale ref={ref} size={32} {...props} />);
			// This example shows how custom JSX can be provided to the toolbar in the
			// jsx field to replace the content specified in the other fields. The JSX
			// added can be customized using the host applications own CSS.
			toolbarConfig = {
				leftBar: [
					{ action: "undo", label: "Undo", enable: true },
					{ action: "redo", label: "Redo", enable: true },
					{ divider: true },
					{
						action: "custom-loading",
						tooltip: "A custom loading!",
						jsx: (tabIndex) => (
							<div className="harness-toolbar-jsx-loading">
								<InlineLoading status="active" description="Loading..."
									className={"toolbar-jsx-obj"}
									tabIndex={tabIndex}
									size={this.state.selectedToolbarSize}
								/>
							</div>
						)
					},
					{ divider: true },
					{
						action: "custom-checkbox",
						tooltip: "A custom checkbox!",
						jsx: (tabIndex) => (
							<div className="harness-toolbar-jsx-checkbox">
								<Checkbox id={"custom-checkbox"} defaultChecked labelText={"Check it out"}
									onClick={(e) => window.alert("Checkbox clicked!")}
									className={"toolbar-jsx-obj"}
									tabIndex={tabIndex}
									size={this.state.selectedToolbarSize}
								/>
							</div>
						)
					},
					{ divider: true },
					{
						action: "custom-button",
						tooltip: "A custom button of type primary!",
						jsx: (tabIndex) => (
							<Button id={"custom-button"} kind="primary"
								onClick={(e) => window.alert("Button clicked!")}
								className={"toolbar-jsx-obj"}
								tabIndex={tabIndex}
								size={this.state.selectedToolbarSize}
							>
								Custom button
							</Button>
						)
					},
					{ divider: true },
					{
						action: "custom-dropdown",
						tooltip: () => (this.suppressTooltip ? null : "A drop down using the overflow menu!"),
						jsx: (tabIndex) => (
							<div className="toolbar-custom-button">
								<OverflowMenu
									id={"ovf1"}
									renderIcon={TextScale32}
									iconDescription={""}
									onOpen={() => (
										this.suppressTooltip = true)
									}
									onClose={() => {
										this.suppressTooltip = false;
										window.alert("Option selected");
									}}
									className={"toolbar-jsx-obj"}
									tabIndex={tabIndex}
									size={this.state.selectedToolbarSize}
								>
									<OverflowMenuItem itemText="Big" />
									<OverflowMenuItem itemText="Medium" />
									<OverflowMenuItem itemText="Little" />
								</OverflowMenu>
							</div>
						)
					},
					{ divider: true }
				]
			};
		} else if (this.state.selectedToolbarType === TOOLBAR_TYPE_OVERRIDE_AUTO_ENABLE_DISABLE) {
			toolbarConfig = {
				overrideAutoEnableDisable: true,
				leftBar: [
					{ action: "undo", label: "Undo", enable: false },
					{ action: "redo", label: "Redo", enable: false },
					{ divider: true },
					{ action: "cut", label: "Cut", enable: false, tooltip: "Cut from clipboard" },
					{ action: "copy", label: "Copy", enable: false, tooltip: "Copy from clipboard" },
					{ action: "paste", label: "Paste", enable: false, tooltip: "Paste to canvas" },
					{ divider: true },
					{ action: "createAutoComment", label: "Add Comment", enable: false },
					{ action: "deleteSelectedObjects", label: "Delete", enable: false }
				]
			};
		}

		// Add size property to toolbar config if it exists
		if (toolbarConfig) {
			toolbarConfig.size = this.state.selectedToolbarSize;
		}

		return toolbarConfig;
	}

	getTempContent(vertical) {
		const text1 = "Common Canvas panel.";
		const text2 = "Some temporary content for common canvas panel. This panel can display content from the host application.";
		const className = "harness-panel-temp-content" + (vertical ? " vertical" : "");
		return (
			<div className={className}>
				<div className="title">{text1}</div>
				<div className="text">{text2}</div>
			</div>
		);
	}

	getSidePanel() {
		const sidePanelCanvasConfig = {
			setDiagramJSON: this.setDiagramJSON,
			setPaletteJSON: this.setPaletteJSON,
			setDiagramJSON2: this.setDiagramJSON2,
			setPaletteJSON2: this.setPaletteJSON2,
			canvasFileChooserVisible: this.state.canvasFileChooserVisible,
			canvasFileChooserVisible2: this.state.canvasFileChooserVisible2,
			paletteFileChooserVisible: this.state.paletteFileChooserVisible,
			paletteFileChooserVisible2: this.state.paletteFileChooserVisible2,
			setCanvasDropdownFile: this.setCanvasDropdownFile,
			setCanvasDropdownFile2: this.setCanvasDropdownFile2,
			selectedCanvasDropdownFile: this.state.selectedCanvasDropdownFile,
			selectedCanvasDropdownFile2: this.state.selectedCanvasDropdownFile2,
			setPaletteDropdownSelect: this.setPaletteDropdownSelect,
			setPaletteDropdownSelect2: this.setPaletteDropdownSelect2,
			selectedPaletteDropdownFile: this.state.selectedPaletteDropdownFile,
			selectedPaletteDropdownFile2: this.state.selectedPaletteDropdownFile2,
			clearSavedZoomValues: this.clearSavedZoomValues,
			saveToPdf: this.saveToPdf
		};

		const sidePanelPropertiesConfig = {
			setPropertiesConfigOption: this.setPropertiesConfigOption,
			closePropertiesEditorDialog: this.closePropertiesEditorDialog,
			openPropertiesEditorDialog: this.openPropertiesEditorDialog,
			validateProperties: this.validateProperties,
			setPropertiesJSON: this.setPropertiesJSON,
			closeSidePanelModal: this.closeSidePanelModal,
			showPropertiesDialog: this.state.showPropertiesDialog,
			propertiesContainerType: this.state.propertiesContainerType,
			categoryView: this.state.categoryView,
			applyOnBlur: this.state.applyOnBlur,
			trimSpaces: this.state.trimSpaces,
			iconSwitch: this.state.iconSwitch,
			enableTanstackTable: this.state.enableTanstackTable,
			disableSaveOnRequiredErrors: this.state.disableSaveOnRequiredErrors,
			expressionBuilder: this.state.expressionBuilder,
			displayAdditionalComponents: this.state.displayAdditionalComponents,
			heading: this.state.heading,
			showHeadingDesc: this.state.showHeadingDesc,
			light: this.state.light,
			showRequiredIndicator: this.state.showRequiredIndicator,
			showAlertsTab: this.state.showAlertsTab,
			enableResize: this.state.enableResize,
			returnValueFiltering: this.state.returnValueFiltering,
			initialEditorSize: this.state.initialEditorSize,
			setDisableRowMoveButtons: this.setDisableRowMoveButtons,
			disableRowMoveButtonsPropertyIds: this.state.disableRowMoveButtonsPropertyIds,
			addRemoveRowsEnabled: this.state.addRemoveRowsEnabled,
			addRemoveRowsPropertyId: this.state.addRemoveRowsPropertyId,
			setAddRemoveRows: this.setAddRemoveRows,
			hideEditButtonEnabled: this.state.hideEditButton,
			hideEditButtonPropertyId: this.state.hideEditButtonPropertyId,
			setHideEditButton: this.setHideEditButton,
			tableButtonEnabled: this.state.tableButtonEnabled,
			tableButtonEnabledPropertyId: this.state.tableButtonEnabledPropertyId,
			tableButtonEnabledButtonId: this.state.tableButtonEnabledButtonId,
			setTableButtonEnabled: this.setTableButtonEnabled,
			staticRowsPropertyId: this.state.staticRowsPropertyId,
			staticRowsIndexes: this.state.staticRowsIndexes,
			setStaticRows: this.setStaticRows,
			setActiveTab: this.state.setActiveTab,
			setActiveTabTopLevel: this.setActiveTabTopLevel,
			maxLengthForMultiLineControls: this.state.maxLengthForMultiLineControls,
			maxLengthForSingleLineControls: this.state.maxLengthForSingleLineControls,
			showCharacterCounter: this.state.showCharacterCounter,
			selectedPropertiesDropdownFile: this.state.selectedPropertiesDropdownFile,
			selectedPropertiesFileCategory: this.state.selectedPropertiesFileCategory,
			fileChooserVisible: this.state.propertiesFileChooserVisible,
			setPropertiesDropdownSelect: this.setPropertiesDropdownSelect,
			propertiesSchemaValidation: this.state.propertiesSchemaValidation,
			applyPropertiesWithoutEdit: this.state.applyPropertiesWithoutEdit,
			conditionHiddenPropertyHandling: this.state.conditionHiddenPropertyHandling,
			conditionDisabledPropertyHandling: this.state.conditionDisabledPropertyHandling,
			propertiesValidationHandler: this.state.propertiesValidationHandler,
			wideFlyoutPrimaryButtonDisabled: this.state.wideFlyoutPrimaryButtonDisabled,
			disableWideFlyoutPrimaryButtonForPanelId: this.state.disableWideFlyoutPrimaryButtonForPanelId,
			disableWideFlyoutPrimaryButton: this.disableWideFlyoutPrimaryButton,
			convertValueDataTypes: this.state.convertValueDataTypes
		};

		const sidePanelAPIConfig = {
			getCanvasInfo: this.getCanvasInfo,
			setApiSelectedOperation: this.setApiSelectedOperation,
			getPipelineFlow: this.getPipelineFlow,
			setPipelineFlow: this.setPipelineFlow,
			addNodeTypeToPalette: this.addNodeTypeToPalette,
			setNodeLabel: this.setNodeLabel,
			setPortLabel: this.setPortLabel,
			setNodeDecorations: this.setNodeDecorations,
			setCommentDecorations: this.setCommentDecorations,
			setLinkDecorations: this.setLinkDecorations,
			getZoomToReveal: this.getZoomToReveal,
			zoomCanvasForObj: this.zoomCanvasForObj,
			zoomCanvasForLink: this.zoomCanvasForLink,
			setCommentHighlightText: this.setCommentHighlightText,
			appendNotificationMessages: this.appendNotificationMessages,
			clearNotificationMessages: this.clearNotificationMessages,
			selectedOperation: this.state.apiSelectedOperation
		};

		return (
			<SidePanel
				canvasConfig={sidePanelCanvasConfig}
				propertiesConfig={sidePanelPropertiesConfig}
				apiConfig={sidePanelAPIConfig}
				openSidepanelCanvas={this.state.openSidepanelCanvas}
				openSidepanelProperties={this.state.openSidepanelProperties}
				openSidepanelAPI={this.state.openSidepanelAPI}
				selectedPanel={this.state.selectedPanel}
				log={this.log}
				setStateValue={this.setStateValue}
				getStateValue={this.getStateValue}
			/>
		);
	}

	handleThemeChange() {
		document.documentElement.setAttribute("elyra-canvas-theme", this.state.lightTheme ? "g10" : "g90");

		this.setState((prevState) => ({
			...prevState,
			lightTheme: !prevState.lightTheme,
		}));
	}

	componentDidUpdate(prevProps, prevState) {
		if (prevState.carbonV12 !== this.state.carbonV12) {
			this.applyCarbonStylesheet();
		}
	}

	// Carbon's v12 appearance is compiled into its CSS (see
	// assets/styles/harness-v12.scss), so the harness loads two stylesheets,
	// one compiled for v11 and one for v12. This enables the one that matches
	// the toggle and disables the other. This is only needed because the harness
	// can switch versions at runtime; a real application would compile just one.
	//
	// The stylesheet being switched to is enabled first and the other is only
	// disabled once the new one has loaded. A stylesheet that was disabled
	// before it finished loading is not fetched until it is enabled, so
	// disabling the old one straight away would leave the page unstyled until
	// the new one arrives.
	applyCarbonStylesheet() {
		const links = Array.from(document.querySelectorAll("link[rel='stylesheet']"));
		const v12Link = links.find((link) => (link.getAttribute("href") || "").endsWith("/css/harness-v12.css"));
		const v11Link = links.find((link) => (link.getAttribute("href") || "").endsWith("/css/harness.css"));
		if (!v12Link || !v11Link) {
			return;
		}

		const wantV12 = this.state.carbonV12;
		const newLink = wantV12 ? v12Link : v11Link;
		const oldLink = wantV12 ? v11Link : v12Link;

		const disableOld = () => {
			// Ignore if the toggle has been flipped again while loading.
			if (this.state.carbonV12 === wantV12) {
				oldLink.disabled = true;
			}
		};

		newLink.disabled = false;
		if (newLink.sheet) {
			disableOld();
		} else {
			newLink.addEventListener("load", disableOld, { once: true });
		}
	}

	handleV12Toggle() {
		this.setState((prevState) => ({
			...prevState,
			carbonV12: !prevState.carbonV12,
		}));
	}

	/**
	 * Handles the CSP-enabled toggle in the toolbar.
	 * Posts the new value to the server, then navigates to the origin so the
	 * browser performs a genuine fresh page load (distinct from the current
	 * "/#/" URL) and the updated Content-Security-Policy header takes effect.
	 * @param {boolean} val - The new toggle value (true = CSP on, false = CSP off).
	 */
	handleCspToggle(val) {
		fetch("/v1/test-harness/csp-enabled", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			credentials: "include",
			body: JSON.stringify({ enabled: val })
		})
			.then((response) => {
				if (response.ok) {
					window.location.replace(window.location.origin + "/");
				}
			});
	}

	getNavigationBar() {
		const currentPipelineId = this.canvasController.getCurrentBreadcrumb().pipelineId;
		const breadcrumbs = (<Breadcrumbs
			canvasController={this.canvasController}
			breadcrumbsDef={this.state.breadcrumbsDef}
			currentPipelineId={currentPipelineId}
		/>);
		const todaysDate = new Date();
		const todaysDateFormatted = "v13 - " + todaysDate.toISOString().split("T")[0];

		// Create toolbar configuration object
		const toolbarConfig = {
			leftBar: [
				{
					action: "console",
					label: "Console",
					enable: true,
					iconEnabled: (<OpenPanelFilledBottom size={16} />),
					tooltip: "Console"
				},
				{
					action: "downloadFlow",
					label: "Download pipeline flow",
					enable: true,
					iconEnabled: (<Download size={16} />),
					tooltip: "Download pipeline flow"
				},
				{
					action: "downloadPalette",
					label: "Download palette",
					enable: true,
					iconEnabled: (<Download size={16} />),
					tooltip: "Download palette"
				},
				{ divider: true },
				{
					action: "loadFromStudio",
					label: "Load from Studio",
					enable: true,
					iconEnabled: (<DocumentImport size={16} />),
					tooltip: "Load palette and flow from Canvas Studio"
				},
				{ divider: true },
				{
					action: "theme-toggle",
					label: "Switch Theme",
					enable: true,
					jsx: (tabIndex) => (
						<div className="harness-theme-toggle-wrapper" tabIndex={-1}>
							<Toggle
								id="harness-toggle-theme"
								aria-label="Select theme"
								size="sm"
								labelA="Light"
								labelB="Dark"
								className="toolbar-jsx-obj"
								toggled={this.state.lightTheme}
								onToggle={this.handleThemeChange.bind(this)}
								tabIndex={tabIndex}
							/>
						</div>
					),
					tooltip: "Switch Theme"
				},
				{ divider: true },
				{
					action: "csp-toggle",
					label: "CSP",
					enable: true,
					jsx: (tabIndex) => (
						<div className="harness-theme-toggle-wrapper" tabIndex={-1}>
							<Toggle
								id="harness-toggle-csp"
								aria-label="Enable Content Security Policy"
								size="sm"
								labelA="CSP Off"
								labelB="CSP On"
								className="toolbar-jsx-obj"
								toggled={this.state.cspEnabled}
								onToggle={this.handleCspToggle.bind(this)}
								tabIndex={tabIndex}
							/>
						</div>
					),
					tooltip: "Enable/disable Content Security Policy (page will reload)"
				},
				{ divider: true },
				{
					action: "v12-toggle",
					label: "Carbon v12",
					enable: true,
					jsx: (tabIndex) => (
						<div className="harness-theme-toggle-wrapper" tabIndex={-1}>
							<Toggle
								id="harness-toggle-v12"
								aria-label="Enable Carbon v12 feature flags"
								size="sm"
								labelA="v11"
								labelB="v12"
								className="toolbar-jsx-obj"
								toggled={this.state.carbonV12}
								onToggle={this.handleV12Toggle.bind(this)}
								tabIndex={tabIndex}
							/>
						</div>
					),
					tooltip: "Enable/disable Carbon v12 feature flags"
				},
				{ divider: true },
				{
					action: "breadcrumbs",
					label: "Breadcrumbs",
					enable: true,
					jsx: (tabIndex) => (
						<div className="harness-pipeline-breadcrumbs-container toolbar-jsx-obj" tabIndex={tabIndex}>
							{breadcrumbs}
						</div>
					)
				}
			],
			rightBar: [
				{
					action: "studio",
					label: "Canvas Studio",
					enable: true,
					iconEnabled: (<SelectWindow size={16} />),
					tooltip: "Open Canvas Studio (no-code builder)"
				},
				{ divider: true },
				{
					action: "help",
					label: "Elyra Canvas Documentation",
					enable: true,
					iconEnabled: (<Help size={16} />),
					tooltip: "Elyra Canvas Docs",
					isExternalLink: true,
					externalUrl: "https://elyra-ai.github.io/canvas/"
				},
				{ divider: true },
				{
					action: "sidepanelCanvas",
					label: "Common Canvas Options",
					enable: true,
					iconEnabled: (<FlowData size={16} />),
					tooltip: "Common Canvas Options"
				},
				{
					action: "sidepanelAPI",
					label: "Common Canvas API",
					enable: true,
					iconEnabled: (<Api size={16} />),
					tooltip: "Common Canvas API"
				},
				{
					action: "sidepanelProperties",
					label: "Common Properties Options",
					enable: true,
					iconEnabled: (<GuiManagement size={16} />),
					tooltip: "Common Properties Options"
				}
			]
		};

		return (
			<div className="harness-app-navbar" role="banner" aria-label="Test harness">
				<div className="harness-title-container">
					<span className="harness-title">Elyra Canvas</span>
					<span className="harness-version">{todaysDateFormatted}</span>
				</div>
				<Toolbar
					config={toolbarConfig}
					instanceId={this.canvasController.getInstanceId()}
					toolbarActionHandler={this.toolbarActionHandler.bind(this)}
					additionalText={{
						overflowMenuLabel: "Overflow menu",
						ariaLabel: "Test harness"
					}}
					size="lg"
				/>
			</div>
		);
	}

	toolbarActionHandler(action) {
		switch (action) {
		case "studio":
			this.goToStudio();
			break;
		case "loadFromStudio":
			this.loadFromStudio();
			break;
		case "console":
			this.openConsole();
			break;
		case "downloadFlow":
			this.downloadPipelineFlow();
			break;
		case "downloadPalette":
			this.downloadPalette();
			break;
		case "sidepanelProperties":
			this.sidePanelProperties();
			break;
		case "sidepanelAPI":
			this.sidePanelAPI();
			break;
		case "sidepanelCanvas":
			this.sidePanelCanvas();
			break;
		case "help":
			window.open("https://elyra-ai.github.io/canvas/", "_blank");
			break;
		default:
			break;
		}
	}

	render() {
		this.canvasController.log("-------------------------------");
		this.canvasController.log("Test Harness render");
		this.canvasController.log("-------------------------------");

		const navBar = this.getNavigationBar();
		const commonCanvasConfig = this.getCanvasConfig();
		const commonCanvasConfig2 = this.getCanvasConfig2();
		const toolbarConfig = this.getToolbarConfig();
		const notificationBarConfig = this.getNotificationBarConfig();

		const contextMenuConfig = {
			enableCreateSupernodeNonContiguous: this.state.selectedCreateSupernodeNonContiguous,
			defaultMenuEntries: {
				saveToPalette: this.state.selectedSaveToPalette,
				createSupernode: true,
				displaySupernodeFullPage: true
			}
		};

		const keyboardConfig = {
			actions: {
				delete: true,
				undo: true,
				redo: true,
				selectAll: true,
				deselectAll: true,
				cutToClipboard: true,
				copyToClipboard: true,
				pasteFromClipboard: true
			}
		};

		let commonPropertiesContainer = null;
		let rightFlyoutContentProperties = null;
		let rightFlyoutContentProperties2 = null;
		let showRightFlyoutProperties = false;
		let showRightFlyoutProperties2 = false;
		if (this.state.propertiesContainerType === PROPERTIES_FLYOUT) {
			showRightFlyoutProperties = (this.state.showPropertiesDialog && this.state.propertiesContainerType === PROPERTIES_FLYOUT) || this.state.selectedShowRightFlyout;
			showRightFlyoutProperties2 = this.state.showPropertiesDialog2 && this.state.propertiesContainerType === PROPERTIES_FLYOUT;
			if (showRightFlyoutProperties) {
				rightFlyoutContentProperties = this.getCommonProperties();
			}
			if (showRightFlyoutProperties2) {
				rightFlyoutContentProperties2 = this.getCommonProperties2();
			}
		} else {
			commonPropertiesContainer = (
				<div className="harness-common-properties">
					{this.getCommonProperties()}
				</div>);
		}

		const bottomPanelContent = this.getTempContent();
		const topPanelContent = this.getTempContent();

		const rightFlyoutContent = rightFlyoutContentProperties
			? rightFlyoutContentProperties
			: this.getTempContent(true);

		const leftFlyoutContent = this.getTempContent(true);

		var firstCanvas = (
			<CommonCanvas
				config={commonCanvasConfig}
				contextMenuHandler={this.contextMenuHandler}
				beforeEditActionHandler={this.beforeEditActionHandler}
				editActionHandler={this.editActionHandler}
				clickActionHandler={this.clickActionHandler}
				decorationActionHandler={this.decorationActionHandler}
				selectionChangeHandler={this.selectionChangeHandler}
				layoutHandler={this.layoutHandler}
				tipHandler={this.tipHandler}
				actionLabelHandler={this.actionLabelHandler}
				toolbarConfig={toolbarConfig}
				notificationConfig={this.state.selectedNotificationConfig ? this.state.notificationConfig : null}
				notificationBarConfig={notificationBarConfig}
				contextMenuConfig={contextMenuConfig}
				keyboardConfig={keyboardConfig}
				leftFlyoutContent={leftFlyoutContent}
				showLeftFlyout={this.state.selectedShowLeftFlyout}
				rightFlyoutContent={rightFlyoutContent}
				showRightFlyout={showRightFlyoutProperties || this.state.selectedShowRightFlyout}
				bottomPanelContent={bottomPanelContent}
				showBottomPanel={this.state.selectedShowBottomPanel}
				topPanelContent={topPanelContent}
				showTopPanel={this.state.selectedShowTopPanel}
				canvasController={this.canvasController}
			/>);

		if (this.state.selectedExampleApp === EXAMPLE_APP_NONE) {
			this.canvasRef = null;
		} else {
			this.canvasRef = React.createRef();
		}
		if (this.state.selectedExampleApp === EXAMPLE_APP_FLOWS) {
			firstCanvas = (
				<FlowsCanvas
					ref={this.canvasRef}
					config={commonCanvasConfig}
					canvasController={this.canvasController}
				/>
			);
		} else if (this.state.selectedExampleApp === EXAMPLE_APP_TABLES) {
			firstCanvas = (
				<TablesCanvas
					ref={this.canvasRef}
					config={commonCanvasConfig}
				/>
			);
		} else if (this.state.selectedExampleApp === EXAMPLE_APP_STAGES) {
			firstCanvas = (
				<StagesCanvas
					ref={this.canvasRef}
					config={commonCanvasConfig}
				/>
			);
		} else if (this.state.selectedExampleApp === EXAMPLE_APP_STAGES_CARD_NODE) {
			firstCanvas = (
				<StagesCardNodeCanvas
					ref={this.canvasRef}
					config={commonCanvasConfig}
				/>
			);
		} else if (this.state.selectedExampleApp === EXAMPLE_APP_PROMPT) {
			firstCanvas = (
				<PromptCanvas
					ref={this.canvasRef}
					config={commonCanvasConfig}
				/>
			);
		} else if (this.state.selectedExampleApp === EXAMPLE_APP_LOGIC) {
			firstCanvas = (
				<LogicCanvas
					ref={this.canvasRef}
					config={commonCanvasConfig}
				/>
			);
		} else if (this.state.selectedExampleApp === EXAMPLE_APP_LINK_TYPES) {
			firstCanvas = (
				<LinkTypesCanvas
					ref={this.canvasRef}
					config={commonCanvasConfig}
				/>
			);
		} else if (this.state.selectedExampleApp === EXAMPLE_APP_READ_ONLY) {
			firstCanvas = (
				<ReadOnlyCanvas
					ref={this.canvasRef}
					config={commonCanvasConfig}
				/>
			);
		} else if (this.state.selectedExampleApp === EXAMPLE_APP_PROGRESS) {
			firstCanvas = (
				<ProgressCanvas
					ref={this.canvasRef}
					config={commonCanvasConfig}
				/>
			);
		} else if (this.state.selectedExampleApp === EXAMPLE_APP_EXTERNAL) {
			firstCanvas = (
				<ExternalCanvas
					ref={this.canvasRef}
					config={commonCanvasConfig}
				/>
			);
		} else if (this.state.selectedExampleApp === EXAMPLE_APP_EXPLAIN) {
			firstCanvas = (
				<ExplainCanvas
					ref={this.canvasRef}
					config={commonCanvasConfig}
				/>
			);
		} else if (this.state.selectedExampleApp === EXAMPLE_APP_EXPLAIN2) {
			firstCanvas = (
				<Explain2Canvas
					ref={this.canvasRef}
					config={commonCanvasConfig}
				/>
			);
		} else if (this.state.selectedExampleApp === EXAMPLE_APP_STREAMS) {
			firstCanvas = (
				<StreamsCanvas
					ref={this.canvasRef}
					config={commonCanvasConfig}
				/>
			);
		} else if (this.state.selectedExampleApp === EXAMPLE_APP_JSX_ICONS) {
			firstCanvas = (
				<JsxIconsCanvas
					ref={this.canvasRef}
					config={commonCanvasConfig}
				/>
			);
		} else if (this.state.selectedExampleApp === EXAMPLE_APP_ALL_PORTS) {
			firstCanvas = (
				<AllPortsCanvas
					ref={this.canvasRef}
					config={commonCanvasConfig}
				/>
			);
		} else if (this.state.selectedExampleApp === EXAMPLE_APP_PARALLAX) {
			firstCanvas = (
				<ParallaxCanvas
					ref={this.canvasRef}
					config={commonCanvasConfig}
				/>
			);

		} else if (this.state.selectedExampleApp === EXAMPLE_APP_NETWORK) {
			firstCanvas = (
				<NetworkCanvas
					ref={this.canvasRef}
					config={commonCanvasConfig}
				/>
			);

		} else if (this.state.selectedExampleApp === EXAMPLE_APP_WYSIWYG) {
			firstCanvas = (
				<WysiwygCommentsCanvas
					ref={this.canvasRef}
					config={commonCanvasConfig}
				/>
			);
		} else if (this.state.selectedExampleApp === EXAMPLE_APP_REACT_NODES_DRAGGABLE) {
			firstCanvas = (
				<ReactNodesDraggableCanvas
					ref={this.canvasRef}
					config={commonCanvasConfig}
				/>
			);
		} else if (this.state.selectedExampleApp === EXAMPLE_APP_REACT_NODES_CARBON) {
			firstCanvas = (
				<ReactNodesCarbonCanvas
					ref={this.canvasRef}
					config={commonCanvasConfig}
				/>
			);
		} else if (this.state.selectedExampleApp === EXAMPLE_APP_REACT_NODES_MAPPING) {
			firstCanvas = (
				<ReactNodesMappingCanvas
					ref={this.canvasRef}
					config={commonCanvasConfig}
				/>
			);
		}

		let commonCanvas;
		if (this.state.selectedExtraCanvasDisplayed) {
			const rightFlyoutContent2 = rightFlyoutContentProperties2
				? rightFlyoutContentProperties2
				: this.getTempContent(true);

			commonCanvas = (<React.Fragment>
				<div className="harness-canvas-single">
					{firstCanvas}
				</div>
				<div className="harness-canvas-single">
					<CommonCanvas
						config={commonCanvasConfig2}
						contextMenuHandler={this.contextMenuHandler}
						editActionHandler={this.extraCanvasEditActionHandler}
						clickActionHandler={this.extraCanvasClickActionHandler}
						toolbarConfig={toolbarConfig}
						canvasController={this.canvasController2}
						notificationConfig={this.state.selectedNotificationConfig2 ? this.state.notificationConfig2 : null}
						rightFlyoutContent={rightFlyoutContent2}
						showRightFlyout={showRightFlyoutProperties2}
						selectionChangeHandler={this.selectionChangeHandler2}
					/>
				</div>
			</React.Fragment>);
		} else {
			commonCanvas = firstCanvas;
		}


		const sidePanel = this.state.openSidepanelCanvas || this.state.openSidepanelProperties || this.state.openSidepanelAPI
			? this.getSidePanel()
			: null;

		let consoleView = null;
		if (this.state.consoleOpened) {
			consoleView = (
				<Console
					classname={classNames({ "side-panel-open": this.isSidePanelOpen() })}
					consoleOpened={this.state.consoleOpened}
					logs={this.state.consoleout}
				/>
			);
		}

		const className = classNames(
			"harness-canvas-container",
			{ "double": this.state.selectedExtraCanvasDisplayed },
			{ "side-panel-open": this.isSidePanelOpen() },
			{ "console-panel-open": this.state.consoleOpened }
		);

		const mainView = (<div id="harness-app-container">
			{navBar}
			{sidePanel}
			{!isEmpty(this.state.propertiesInfo) ? commonPropertiesContainer : null}
			<main className={className}
				aria-label="Test harness"
				aria-roledescription={"Display"}
			>
				{commonCanvas}
			</main>
			{consoleView}
		</div>);

		return (
			<FeatureFlags
				enableV12Release={this.state.carbonV12}
				enableV12Overflowmenu={this.state.carbonV12}
				enableV12DynamicFloatingStyles={this.state.carbonV12}
			>
				<IntlProvider locale={this.locale} defaultLocale="en" messages={this.messages}>
					{mainView}
				</IntlProvider>
			</FeatureFlags>
		);
	}
}

export default App;
