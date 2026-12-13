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

import ArrangeLayoutAction from "../command-actions/arrangeLayoutAction.js";
import AttachNodeToLinksAction from "../command-actions/attachNodeToLinksAction.js";
import CommandStack from "../command-stack/command-stack.js";
import ConvertSuperNodeExternalToLocal from "../command-actions/convertSuperNodeExternalToLocalAction.js";
import ConvertSuperNodeLocalToExternal from "../command-actions/convertSuperNodeLocalToExternalAction.js";
import CreateAutoNodeAction from "../command-actions/createAutoNodeAction.js";
import CreateCommentAction from "../command-actions/createCommentAction.js";
import CreateCommentLinkAction from "../command-actions/createCommentLinkAction.js";
import CreateNodeAction from "../command-actions/createNodeAction.js";
import CreateNodeLinkAction from "../command-actions/createNodeLinkAction.js";
import CreateNodeLinkDetachedAction from "../command-actions/createNodeLinkDetachedAction.js";
import CreateNodeOnLinkAction from "../command-actions/createNodeOnLinkAction.js";
import CreateNodeAttachLinksAction from "../command-actions/createNodeAttachLinksAction.js";
import CreateSuperNodeAction from "../command-actions/createSuperNodeAction.js";
import CollapseSuperNodeInPlaceAction from "../command-actions/collapseSuperNodeInPlaceAction.js";
import ColorSelectedObjectsAction from "../command-actions/colorSelectedObjectsAction.js";
import DeconstructSuperNodeAction from "../command-actions/deconstructSuperNodeAction.js";
import DeleteLinkAction from "../command-actions/deleteLinkAction.js";
import DeleteObjectsAction from "../command-actions/deleteObjectsAction.js";
import DisconnectObjectsAction from "../command-actions/disconnectObjectsAction.js";
import DisplayPreviousPipelineAction from "../command-actions/displayPreviousPipelineAction.js";
import DisplaySubPipelineAction from "../command-actions/displaySubPipelineAction.js";
import EditCommentAction from "../command-actions/editCommentAction.js";
import EditDecorationLabelAction from "../command-actions/editDecorationLabelAction.js";
import SetNodeLabelAction from "../command-actions/setNodeLabelAction.js";
import ExpandSuperNodeInPlaceAction from "../command-actions/expandSuperNodeInPlaceAction.js";
import InsertNodeIntoLinkAction from "../command-actions/insertNodeIntoLinkAction.js";
import MoveObjectsAction from "../command-actions/moveObjectsAction.js";
import PasteAction from "../command-actions/pasteAction.js";
import SaveToPaletteAction from "../command-actions/saveToPaletteAction.js";
import SetObjectsStyleAction from "../command-actions/setObjectsStyleAction.js";
import SetLinksStyleAction from "../command-actions/setLinksStyleAction.js";
import UpdateLinkAction from "../command-actions/updateLinkAction.js";
import LabelUtil from "./label-util.js";
import Logger from "../logging/canvas-logger.js";
import CanvasUtils from "./common-canvas-utils";
import ObjectModel from "../object-model/object-model.js";
import SizeAndPositionObjectsAction from "../command-actions/sizeAndPositionObjectsAction.js";
import getContextMenuDefinition from "./canvas-controller-menu-utils.js";
import { get, isEmpty } from "lodash";
import { CANVAS_FOCUS,
	SINGLE_CLICK,
	LINK_SELECTION_NONE, LINK_SELECTION_DETACHABLE,
	SNAP_TO_GRID_NONE, SUPER_NODE, WYSIWYG, CAUSE_MOUSE, CAUSE_KEYBOARD,
	CONNECTED_BRANCH, CONNECTED_UPSTREAM, CONNECTED_DOWNSTREAM,
	TIP_TYPE_PALETTE_ITEM, TIP_TYPE_PALETTE_CATEGORY, TIP_TYPE_NODE,
	TIP_TYPE_PORT, TIP_TYPE_DEC, TIP_TYPE_LINK, TIP_TYPE_STATE_TAG,
	HORIZONTAL, VERTICAL,
	ACTION_UNDO, ACTION_REDO, ACTION_CUT, ACTION_COPY, ACTION_PASTE,
	ACTION_DELETE_SELECTED_OBJECTS, ACTION_EXPAND_SUPERNODE_IN_PLACE,
	ACTION_EXPAND_SUPERNODE_FULL_PAGE, ACTION_ZOOM_IN, ACTION_ZOOM_OUT,
	ACTION_ZOOM_FIT, ACTION_SHOW_COMMENTS, ACTION_HIDE_COMMENTS,
	ACTION_SET_COMMENT_EDIT_MODE, ACTION_SET_NODE_LABEL_EDIT,
	ACTION_TOGGLE_PALETTE, ACTION_OPEN_PALETTE, ACTION_CLOSE_PALETTE,
	ACTION_TOGGLE_NOTIFICATION_PANEL, ACTION_CONNECT_FROM_PORT, ACTION_CONNECT_TO_PORT,
	ACTION_CREATE_COMMENT, ACTION_CREATE_WYSIWYG_COMMENT,
	ACTION_CREATE_AUTO_COMMENT, ACTION_CREATE_AUTO_WYSIWYG_COMMENT,
	ACTION_DELETE_LINK, ACTION_ARRANGE_HORIZONTALLY, ACTION_ARRANGE_VERTICALLY,
	ACTION_COLLAPSE_SUPERNODE_IN_PLACE,
	ACTION_SET_NODE_DECORATION_LABEL_EDIT, ACTION_SET_COMMENT_DECORATION_LABEL_EDIT,
	ACTION_SET_LINK_DECORATION_LABEL_EDIT, ACTION_SELECT_ALL, ACTION_DESELECT_ALL,
	ACTION_TOGGLE_COMMENTS, ACTION_SET_ZOOM, ACTION_OPEN_NOTIFICATION_PANEL,
	ACTION_CLOSE_NOTIFICATION_PANEL, ACTION_LOAD_PIPELINE_FLOW,
	ACTION_DISPLAY_PREVIOUS_PIPELINE, ACTION_COLOR_SELECTED_OBJECTS,
	ACTION_DISCONNECT_NODE, ACTION_SAVE_TO_PALETTE,
	ACTION_CREATE_NODE, ACTION_CREATE_AUTO_NODE, ACTION_CREATE_NODE_ON_LINK,
	ACTION_CREATE_NODE_ATTACH_LINKS, ACTION_CREATE_SUPERNODE,
	ACTION_CREATE_SUPERNODE_EXTERNAL, ACTION_DECONSTRUCT_SUPERNODE,
	ACTION_CONVERT_SUPERNODE_EXTERNAL_TO_LOCAL, ACTION_CONVERT_SUPERNODE_LOCAL_TO_EXTERNAL,
	ACTION_INSERT_NODE_INTO_LINK, ACTION_ATTACH_NODE_TO_LINKS,
	ACTION_MOVE_OBJECTS, ACTION_RESIZE_OBJECTS, ACTION_SET_OBJECTS_STYLE,
	ACTION_SET_LINKS_STYLE, ACTION_UPDATE_LINK, ACTION_SET_NODE_LABEL,
	ACTION_EDIT_COMMENT, ACTION_EDIT_DECORATION_LABEL,
	ACTION_LINK_NODES, ACTION_LINK_NODES_AND_REPLACE, ACTION_LINK_COMMENT,
	ACTION_CREATE_DETACHED_LINK,
	ACTION_HIGHLIGHT_BRANCH, ACTION_HIGHLIGHT_UPSTREAM, ACTION_HIGHLIGHT_DOWNSTREAM,
	ACTION_UNHIGHLIGHT
} from "./constants/canvas-constants";

import { cloneDeep } from "lodash";

// Global instance ID counter
var commonCanvasControllerInstanceId = 0;

export default class CanvasController {

	constructor(instanceId = commonCanvasControllerInstanceId++) {
		this.logger = new Logger("CanvasController");

		this.contextMenuConfig = {
			enableCreateSupernodeNonContiguous: false,
			defaultMenuEntries: {
				saveToPalette: false,
				createSupernode: true,
				displaySupernodeFullPage: true,
				colorBackground: true
			}
		};

		this.keyboardConfig = {
			actions: {
				delete: true,
				undo: true,
				redo: true,
				selectAll: true,
				deselectAll: true,
				copyToClipboard: true,
				cutToClipboard: true,
				pasteFromClipboard: true
			}
		};

		this.handlers = {
			contextMenuHandler: null,
			beforeEditActionHandler: null,
			editActionHandler: null,
			clickActionHandler: null,
			decorationActionHandler: null,
			tipHandler: null,
			layoutHandler: null,
			idGeneratorHandler: null,
			selectionChangeHandler: null,
			actionLabelHandler: null
		};

		this.objectModel = new ObjectModel();
		this.commandStack = new CommandStack();

		// Create a util object to serve up translated messages when needed.
		// The intl object will be provided to labelUtil when we get it from
		// common-canvas.jsx.
		this.labelUtil = new LabelUtil();

		// The following two functions must bind to this so that the correct canvas
		// controller context can be accessed in context menu wrapper component.
		this.contextMenuActionHandler = this.contextMenuActionHandler.bind(this);
		this.closeContextMenu = this.closeContextMenu.bind(this);

		this.isContextToolbarForNonSelectedObj = this.isContextToolbarForNonSelectedObj.bind(this);

		// Use provided instanceId or auto-generated ID.
		this.instanceId = instanceId;

		// Global variable to track whether branch highlighting is displayed or not.
		this.branchHighlighted = false;

		// Stores the object that is currently focused. This can be a node, comment
		// or link OR the string stored in the constant CANVAS_FOCUS. The focusObject
		// is maintained even if the focus goes outside the canvas. This helps in the
		// situation where focus goes to a context menu (outside the canvas) and then,
		// when the menu is closed,  we want the focus to go back to the originally
		// focused object.
		this.focusObject = null;
	}

	// ---------------------------------------------------------------------------
	// Config methods
	// ---------------------------------------------------------------------------

	setCanvasConfig(config) {
		this.logger.log("Setting Canvas Config");
		if (config) {
			// TODO - Remove these next four lines in next major release.
			const correctConfig = this.correctTypo(config);
			correctConfig.enableNodeLayout =
				CanvasUtils.convertPortPosInfo(correctConfig.enableNodeLayout);
			correctConfig.enableNodeLayout =
				CanvasUtils.convertPortDisplayInfo(correctConfig.enableNodeLayout);
			this.objectModel.openPaletteIfNecessary(config);
			this.objectModel.setCanvasConfig(correctConfig);
		}
	}

	// cSpell:disable
	// Converts the config option 'enableHightlightNodeOnNewLinkDrag' (which has
	// a typo with a 't' in the middle of 'Highlight') if present, to the correct
	// name.
	// TODO -- remove this at the next major version change.
	correctTypo(config) {
		if (!isEmpty(config) && typeof config.enableHightlightNodeOnNewLinkDrag === "boolean") {
			config.enableHighlightNodeOnNewLinkDrag = config.enableHightlightNodeOnNewLinkDrag;
			delete config.enableHightlightNodeOnNewLinkDrag; // Delete it so it doesn't cause debugging confusion
		}
		return config;
	}
	// cSpell:enable

	getCanvasConfig() {
		return this.objectModel.getCanvasConfig();
	}

	setIntl(intl) {
		this.labelUtil.setIntl(intl);
	}

	getIntl() {
		return this.labelUtil.getIntl();
	}

	setToolbarConfig(config) {
		this.logger.log("Setting Toolbar Config");
		this.objectModel.setToolbarConfig(config);
	}

	setNotificationPanelConfig(config) {
		this.logger.log("Setting Notif Panel Config");
		this.objectModel.setNotificationPanelConfig(config);
	}

	setNotificationBarConfig(config) {
		this.logger.log("Setting Notif Bar Config");
		this.objectModel.setNotificationBarConfig(config);
	}

	setLeftFlyoutConfig(config) {
		this.logger.log("Setting Left Flyout Config");
		this.objectModel.setLeftFlyoutConfig(config);
	}

	setRightFlyoutConfig(config) {
		this.logger.log("Setting Right Flyout Config");
		this.objectModel.setRightFlyoutConfig(config);
	}

	setBottomPanelConfig(config) {
		this.logger.log("Setting Bottom Panel Config");
		this.objectModel.setBottomPanelConfig(config);
	}

	setTopPanelConfig(config) {
		this.logger.log("Setting Top Panel Config");
		this.objectModel.setTopPanelConfig(config);
	}

	setContextMenuConfig(contextMenuConfig) {
		this.logger.log("Setting Context Menu Config");
		if (contextMenuConfig) {
			const defaultMenuEntries = Object.assign(this.contextMenuConfig.defaultMenuEntries, contextMenuConfig.defaultMenuEntries);
			this.contextMenuConfig = Object.assign(this.contextMenuConfig, contextMenuConfig, { defaultMenuEntries });
		}
	}

	setKeyboardConfig(keyboardConfig) {
		this.logger.log("Setting Keyboard Config");
		if (keyboardConfig && keyboardConfig.actions) {
			this.keyboardConfig.actions = Object.assign({}, this.keyboardConfig.actions, keyboardConfig.actions);
		}
	}

	getKeyboardConfig() {
		return this.keyboardConfig;
	}

	setHandlers(inHandlers) {
		this.logger.log("Setting Handlers");
		this.handlers = Object.assign(this.handlers, inHandlers);
		this.objectModel.setIdGeneratorHandler(inHandlers.idGeneratorHandler);
		this.objectModel.setSelectionChangeHandler(inHandlers.selectionChangeHandler);
		this.objectModel.setLayoutHandler(inHandlers.layoutHandler);
		this.labelUtil.setActionLabelHandler(inHandlers.actionLabelHandler);
	}

	setCanvasContents(canvasContents) {
		this.canvasContents = canvasContents;
	}

	// Returns a reference to the 'top-level' D3 rendering object
	getSVGCanvasD3() {
		if (this.canvasContents) {
			return this.canvasContents.getSVGCanvasD3();
		}
		return null;
	}

	// Allow application to set instanceId.  Needed for server side rendering to prevent
	// new instanceId from being created on page refreshes.
	// @deprecated Use the constructor parameter instead: new CanvasController(instanceId)
	setInstanceId(instanceId) {
		this.instanceId = instanceId;
	}

	// Return a unique identifier for this instance of Common Canvas.
	// The instanceId can be set via the constructor parameter or will be auto-generated.
	getInstanceId() {
		return this.instanceId;
	}

	getObjectModel() {
		return this.objectModel;
	}

	isInternalObjectModelEnabled() {
		return this.getCanvasConfig().enableInternalObjectModel;
	}

	// Returns the redux store
	getStore() {
		return this.getObjectModel().getStore();
	}

	// ---------------------------------------------------------------------------
	// Pipeline flow methods
	// ---------------------------------------------------------------------------

	// Loads the pipelineFlow document provided into Common Canvas and displays it.
	// The document must conform to the pipelineFlow schema as documented in the
	// elyra-ai pipeline-schemas repo. Documents conforming to older versions may be
	// provided but they will be upgraded to the most recent version.
	setPipelineFlow(flow) {
		this.logger.logStartTimer("setPipelineFlow");
		this.objectModel.setPipelineFlow(flow);
		// When a pipeline flow is loaded it may have expanded supernodes which
		// refer to external pipelines and these need to be loaded for the
		// pipeline to display correctly.
		this.ensureVisibleExpandedPipelinesAreLoaded();
		this.logger.logEndTimer("setPipelineFlow");
	}

	// Clears the pipeline flow and displays an empty canvas.
	clearPipelineFlow() {
		this.objectModel.clearPipelineFlow();
	}

	// Returns the current pipelineFlow document in the latest version of the
	// pipelineFlow schema as documented in the elyra-ai pipeline-schemas repo.
	getPipelineFlow() {
		return this.objectModel.getPipelineFlow();
	}

	// Returns the current pipelineFlow document ID.
	getPipelineFlowId() {
		return this.objectModel.getPipelineFlowId();
	}

	// Returns the ID of the primary pipeline from the pipelineFlow.
	getPrimaryPipelineId() {
		return this.objectModel.getPrimaryPipelineId();
	}

	// Returns the external pipeline flow for the url passed in. The external
	// flow must have been loaded through some common-canvas action for this
	// method to be able to return anything.
	getExternalPipelineFlow(url) {
		return this.objectModel.getExternalPipelineFlow(url);
	}

	// Returns the internal format of all canvas data stored in memory by
	// Common Canvas. Nodes, comments and links are returned in the internal
	// format.
	getCanvasInfo() {
		return this.objectModel.getCanvasInfo();
	}

	// Returns the IDs of the ancestor pipeline of the pipeline ID passed in.
	getAncestorPipelineIds(pipelineId) {
		return this.objectModel.getAncestorPipelineIds(pipelineId);
	}

	// Removes all styles from nodes, comments and links. See the setObjectsStyle
	// and setLinkStyle methods for details on setting styles.
	// temporary - is a boolean that indicates whether temporary or permanent
	// styles should be removed.
	removeAllStyles(temporary) {
		this.objectModel.removeAllStyles(temporary);
	}

	// Specifies the new styles for objects that are not highlighted during
	// branch highlighting.
	// newStyle - is a style specification object.
	setSubdueStyle(newStyle) {
		this.objectModel.setSubdueStyle(newStyle);
	}

	// Unsets all branch highlight flags from all nodes and links in the pipeline flow.
	unsetAllBranchHighlight() {
		this.objectModel.unsetAllBranchHighlight();
	}

	// ---------------------------------------------------------------------------
	// Pipeline methods
	// ---------------------------------------------------------------------------

	// Returns the pipeline object for the pipeline Id passed in.
	getPipeline(pipelineId) {
		return this.objectModel.getCanvasInfoPipeline(pipelineId);
	}

	// Returns the ID of the pipeline object which is currently on display
	// in the canvas. Typically, this is the primary pipeline but will be
	// different if the user has navigated into one or more supernodes; in
	// which case it will be the ID of the pipeline at the level in the
	// supernode hierarchy that is currently on display.
	getCurrentPipelineId() {
		return this.objectModel.getCurrentPipelineId();
	}

	// Returns truthy if the pipeline is external (that is it is part of an
	// external pipeline flow). Otherwise, return falsy to indicate the pipeline
	// is local.
	isPipelineExternal(pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).isPipelineExternal();
	}

	// Returns the flow validation messages for the pipeline ID passed in.
	getFlowMessages(pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getFlowMessages();
	}

	// Returns a boolean to indicate whether there are any messages of
	// includeMsgsType in the pipeline identified by the pipeline ID passed in.
	// includeMsgsType - can be either "error" or "warning"
	isFlowValid(includeMsgTypes, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).isFlowValid(includeMsgTypes);
	}

	// Rearranges the nodes in the canvas in the direction specified for the
	// pipeline ID passed in.
	// layoutDirection - can be "horizontal" or "vertical"
	autoLayout(layoutDirection, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).autoLayout(layoutDirection);
	}

	// ---------------------------------------------------------------------------
	// Deprecated methods
	// ---------------------------------------------------------------------------

	// Loads a canvas document (in the format used by WML Canvas) into
	// Common Canvas and displays it.
	setCanvas(canvas) {
		this.objectModel.setCanvas(canvas); // TODO - Remove this method when WML Canvas moves to pipeline flow
	}

	// Loads a canvas palette document (in the format used by WML Canvas) into
	// Common Canvas and displays it in the palette.
	setPaletteData(paletteData) {
		this.objectModel.setPaletteData(paletteData); // TODO - Remove this method when WML Canvas moves to pipeline flow
	}

	// Returns a canvas document (in the format used by WML Canvas).
	getCanvas() {
		return this.objectModel.getCanvas(); // TODO - Remove this method when WML Canvas moves to pipeline flow
	}

	// ---------------------------------------------------------------------------
	// Palette methods
	// ---------------------------------------------------------------------------

	// Loads the palette data as described in the palette schema in
	// elyra-ai pipeline-schemas repo. Any version can be loaded and it will be
	// upgraded to the latest version.
	setPipelineFlowPalette(palette) {
		this.objectModel.setPipelineFlowPalette(palette);
	}

	// Clears the palette data from Common Canvas.
	clearPaletteData() {
		this.objectModel.clearPaletteData();
	}

	// Sets the loading text of the category. If set to a non-empty string the
	// category will show an InlineLoading control in the palette category div
	// with this text as the label. If set to falsy the palette category
	// will display as normal.
	setCategoryLoadingText(categoryId, loadingText) {
		this.objectModel.setCategoryLoadingText(categoryId, loadingText);
	}

	// Sets the empty text of the category. If set to a non-empty string and the
	// category does not have any nodes the palette will show a dummy node with
	// this text as the displayed text. If set to falsy no dummy node will be displayed.
	setCategoryEmptyText(categoryId, emptyText) {
		this.objectModel.setCategoryEmptyText(categoryId, emptyText);
	}

	// Adds a new node into the palette:
	// nodeTypeObj - must conform to the style of node used by the palette as
	// described in the palette schema. See objects in nodeTypes array in the
	// palette schema:
	//  https://github.com/elyra-ai/pipeline-schemas/blob/main/common-canvas/palette/palette-v3-schema.json
	// category - is the name of the palette category where the node will be
	// added. If the category doesn't exist it will be created.
	// categoryLabel - Is an optional param. If a new category is created it will
	// be displayed with this label.
	// categoryDescription - Is an optional param. If a new category is created
	// it will be displayed with this description.
	// categoryImage - Is an optional param. The image displayed for the category provided as a
	// reference to an image or the image itself.
	addNodeTypeToPalette(nodeTypeObj, categoryId, categoryLabel, categoryDescription, categoryImage) {
		this.objectModel.addNodeTypeToPalette(nodeTypeObj, categoryId, categoryLabel, categoryDescription, categoryImage);
	}

	// Adds an array of new node into the palette:
	// nodeTypeObjs - an array of nodetypes that must conform to the style of
	// nodes used by the palette as described in the palette schema. See objects
	// in nodeTypes array in the palette schema:
	//  https://github.com/elyra-ai/pipeline-schemas/blob/main/common-canvas/palette/palette-v3-schema.json
	// category - is the name of the palette category where the node will be
	// added. If the category doesn't exist it will be created.
	// categoryLabel - is an optional param. If a new category is created it will
	// be displayed with this label.
	// categoryImage - the image displayed for the category provided as a
	// reference to an image or the image itself.
	// categoryDescription - Is an optional param. If a new category is created
	// it will be displayed with this description.
	// categoryImage - Is an optional param. The image displayed for the category provided as a
	// reference to an image or the image itself.
	addNodeTypesToPalette(nodeTypeObjs, categoryId, categoryLabel, categoryDescription, categoryImage) {
		this.objectModel.addNodeTypesToPalette(nodeTypeObjs, categoryId, categoryLabel, categoryDescription, categoryImage);
	}

	// Removes nodetypes from a palette category
	// selObjectIds - an array of object IDs to identify the nodetypes to be
	// removed
	// categoryId - the ID of the category from which the nodes will be removed
	removeNodesFromPalette(selObjectIds, categoryId) {
		this.objectModel.addNodeTypesToPalette(selObjectIds, categoryId);
	}

	// Returns the palette data document which will conform to the latest version
	// of the palette schema.
	getPaletteData() {
		return this.objectModel.getPaletteData();
	}

	// Returns the palette node identified by the operator ID passed in.
	getPaletteNode(operatorId) {
		return this.objectModel.getPaletteNode(operatorId);
	}

	// Returns the palette node identified by the node ID passed in.
	getPaletteNodeById(nodeId) {
		return this.objectModel.getPaletteNodeById(nodeId);
	}

	// Returns the category of the palette node identified by the operator passed in
	getCategoryForNode(operatorId) {
		return this.objectModel.getCategoryForNode(operatorId);
	}

	// Converts a node template from the format used in the palette (that conforms
	// to the schema) to the internal node format.
	convertNodeTemplate(nodeTemplate) {
		return this.objectModel.convertNodeTemplate(nodeTemplate);
	}

	// Opens the palette category identified by the category ID passed in.
	openPaletteCategory(categoryId) {
		this.objectModel.setIsOpenCategory(categoryId, true);
	}

	// Closes the palette category identified by the category ID passed in.
	closePaletteCategory(categoryId) {
		this.objectModel.setIsOpenCategory(categoryId, false);
	}

	// Opens all the palette categories.
	openAllPaletteCategories() {
		this.objectModel.setIsOpenAllCategories(true);
	}

	// Closes all the palette categories.
	closeAllPaletteCategories() {
		this.objectModel.setIsOpenAllCategories(false);
	}

	// Returns true or false to indicate whether a palette category is open or not.
	isPaletteCategoryOpen(categoryId) {
		return this.objectModel.isPaletteCategoryOpen(categoryId);
	}

	// ---------------------------------------------------------------------------
	// Selections methods
	// ---------------------------------------------------------------------------

	// Sets the currently selected objects replacing any current selections.
	// newSelection - An array of object IDs for nodes and/or comments
	// pipelineId - Optional. The ID of the pipeline where the objects exist.
	// Selected objects can only be in one pipeline. If this parameter is omitted
	// it is assumed the selections will be for objects in the 'top-level' pipeline
	// being displayed.
	setSelections(newSelections, pipelineId) {
		this.objectModel.setSelections(newSelections, pipelineId);
	}

	// Clears all the current selections from the canvas.
	clearSelections() {
		this.objectModel.clearSelections();
	}

	// Selects all the objects on the canvas.
	selectAll(pipelineId) {
		// Include links in selectAll unless LinkSelection is "None"
		const includeLinks = this.getCanvasConfig().enableLinkSelection !== LINK_SELECTION_NONE;
		this.objectModel.selectAll(includeLinks, pipelineId);
	}

	// De-selects all the objects on the canvas.
	deselectAll(pipelineId) {
		this.objectModel.deselectAll(pipelineId);
	}

	isPrimaryPipelineEmpty() {
		return this.objectModel.isPrimaryPipelineEmpty();
	}

	// Returns an array of the IDs of the currently selected objects.
	getSelectedObjectIds() {
		return this.objectModel.getSelectedObjectIds();
	}

	// Returns the currently selected Nodes.
	getSelectedNodes() {
		return this.objectModel.getSelectedNodes();
	}

	// Returns the currently selected Comments.
	getSelectedComments() {
		return this.objectModel.getSelectedComments();
	}

	// Returns the currently selected Links.
	getSelectedLinks() {
		return this.objectModel.getSelectedLinks();
	}

	// Returns the currently selected objects (Nodes and Comments and Links).
	getSelectedObjects() {
		return this.objectModel.getSelectedObjects();
	}

	// Returns the ID of the pipeline in which the currently selected objects
	// exist. Only one pipeline may contain selected objects.
	getSelectedPipelineId() {
		return this.objectModel.getSelectedPipelineId();
	}

	// Deletes all currently selected objects.
	deleteSelectedObjects() {
		this.objectModel.deleteSelectedObjects();
	}

	// Returns true if the currently selected objects are all linked together.
	// This is used when deciding to creating a supernode.
	areSelectedNodesContiguous() {
		return this.objectModel.areSelectedNodesContiguous();
	}

	areAllObjectsSelected() {
		const includeLinks = this.areDetachableLinksInUse();
		return this.objectModel.areAllObjectsSelected(includeLinks);
	}

	// Returns true if all the selected objects are links.
	areAllSelectedObjectsLinks() {
		return this.objectModel.areAllSelectedObjectsLinks();
	}

	areDetachableLinksInUse() {
		return this.getCanvasConfig().enableLinkSelection === LINK_SELECTION_DETACHABLE;
	}

	isSnapToGridInUse() {
		return this.getCanvasConfig().enableSnapToGridType !== SNAP_TO_GRID_NONE;
	}

	isSelected(objectId, pipelineId) {
		return this.objectModel.isSelected(objectId, pipelineId);
	}

	selectObject(objId, range, augment, pipelineId) {
		this.objectModel.selectObject(objId, range, augment, pipelineId);
	}

	// Internal helper method.
	// Performs required selection action for when either a comment, node or
	// link is clicked (note: this may also apply when a keyboard shortcut
	// simulates a click). This may mean: simply selecting the object; or adding
	// the object to the currently selected set of objects; or even toggling
	// the object's selection off, depending on the value for range or augment.
	// This method also sends the appropriate clickType value to the
	// clickActionHandler callback in the host application.
	selectObjectWithClick(obj, clickType, pipelineId, range = false, augment = false) {
		this.selectObject(obj.id, range, augment, pipelineId);

		const objectType = CanvasUtils.getObjectTypeName(obj);
		this.clickActionHandler({
			clickType,
			objectType,
			id: obj.id,
			selectedObjectIds: this.getSelectedObjectIds(),
			pipelineId: pipelineId });
	}

	// ---------------------------------------------------------------------------
	// Notification messages methods
	// ---------------------------------------------------------------------------

	// Overwrites the array of notification messages shown in the notification
	// panel.
	// newMessage - An array of messages (see getNotificationMessages)
	setNotificationMessages(newMessages) {
		this.objectModel.setNotificationMessages(newMessages);
	}

	// Deletes all notification messages shown in the notification panel.
	clearNotificationMessages() {
		this.objectModel.clearNotificationMessages();
	}

	// Removes the notification messages from the given array of ids
	deleteNotificationMessages(ids) {
		this.objectModel.deleteNotificationMessages(ids);
	}

	// Returns the array of current notification messages. If the messageType is
	// provided only messages of that type will be returned. If messageType is
	// not provided, all messages will be returned. The format of a notification
	// message is an object with these fields:
	// {
	//   "id": string (Required),
	//   "type" : enum, oneOf ["info", "info-square", "success", "warning", "warning-alt", "error"] (Required),
	//   "callback": function, the callback function when a message is clicked (Required),
	//   "title": string (Optional),
	//   "content": string, html, JSX Object (Optional),
	//   "timestamp": string (Optional),
	//   "closeMessage": string (Optional)
	// }
	getNotificationMessages(messageType) {
		return this.objectModel.getNotificationMessages(messageType);
	}

	// Returns the maximum notification message type present in the current set
	// of notification messages. For this: ("error" > "warning" > "success" > "info")
	// The "warning-alt" and "info-square" types are treated as "warning" and
	// "info" respectively.
	getNotificationMessagesMaxType() {
		return this.objectModel.getNotificationMessagesMaxType();
	}

	// ---------------------------------------------------------------------------
	// Objects (nodes and comments) methods
	// ---------------------------------------------------------------------------

	// Moves the objects identified in the data object which must be in the
	// pipeline identified by the pipeline ID.
	// data - A javascript object like this:
	// {
	//   nodes: []       // An array of node and comment IDs
	//   offsetX: number // Offset in pixels the objects will move in the X dir
	//   offsetY: number // Offset in pixels the objects will move in the Y dir
	// }
	moveObjects(data, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).moveObjects(data);
	}

	// Deletes the objects specified in objectIds array.
	// objectIds - An array of node and comment IDs
	deleteObjects(objectIds, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).deleteObjects(objectIds);
	}

	// Removes the links to and from the objects specified in the objectIds array.
	// objectIds - An array of node and comment IDs
	disconnectObjects(objectIds, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).disconnectObjects(objectIds);
	}

	// Deletes the object specified by the id in the pipeline specified by
	// pipeline ID.
	// @Deprecated Use deleteNode or deleteComment as appropriate instead.
	deleteObject(id, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).deleteObject(id);
	}

	// Sets the style of the objects specified by pipelineObjectIds to be
	// the newStyle which will be either temporary or permanent.
	// pipelineObjectIds: This identified the objects to be styles. It is a
	// javascript object like this:
	//   {
	//     <pipelineID_1>: [
	//       <objectID_1_1>,
	//       <objectID_1_2
	//     ],
	//     <pipelineID_2>: [
	//         <objectID_2_1>,
	//         <objectID_2_2
	//     ]
	//   }
	// newStyles - This is a style specification object.
	// temporary - A boolean to indicate if the style is serialized when
	//             getPipelineFlow() method is called or not.
	setObjectsStyle(pipelineObjectIds, newStyle, temporary) {
		this.objectModel.setObjectsStyle(pipelineObjectIds, newStyle, temporary);
	}

	// Sets the styles of multiple objects at once.
	// pipelineObjStyles - Specified the objects and the styles each should be
	// set to. It is a javascript array like this:
	//   [
	//     { pipelineId: <pipelineId>, objId: <objectId>, style: <style_spec>},
	//     { pipelineId: <pipelineId>, objId: <objectId>, style: <style_spec>},
	//     { pipelineId: <pipelineId>, objId: <objectId>, style: <style_spec>}
	//   ]
	// temporary - A boolean to indicate if the styles are serialized when
	//             getPipelineFlow() method is called or not.
	setObjectsMultiStyle(pipelineObjStyles, temporary) {
		this.objectModel.setObjectsMultiStyle(pipelineObjStyles, temporary);
	}

	// Sets the branch highlighting flag on all nodes identified in
	// the pipelineObjectIds parameter.
	setObjectsBranchHighlight(pipelineObjectIds) {
		this.objectModel.setObjectsBranchHighlight(pipelineObjectIds);
	}

	// ---------------------------------------------------------------------------
	// Node methods
	// ---------------------------------------------------------------------------

	// Returns an array of nodes for the pipeline specified by the pipelineId.
	getNodes(pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getNodes();
	}

	// Returns a new node, created from the data parameter, in the pipeline
	// identified by the pipelineId.
	// The data parameter must contain:
	// nodeTemplate -  a node template from the palette. The nodeTemplate
	//                 can be retrieved from the palette using with Canvas
	//                 Controller methods: getPaletteNode or getPaletteNodeById.
	// offsetX - the x coordinate of the new node
	// offsetY - the y coordinate of the new node
	createNode(data, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).createNode(data);
	}

	// Returns an automatically positioned node, created from the data parameter,
	// in the pipeline identified by the pipelineId. If a srcNode is provided,
	// the new node is positioned in an appropriate place relative to it.
	// The data parameter must contain:
	// nodeTemplate -  a node template from the palette. The nodeTemplate
	//                 can be retrieved from the palette using with Canvas
	//                 Controller methods: getPaletteNode or getPaletteNodeById.
	// srcNode -Optional. A node to be used for relative positioning.
	createAutoNode(data, srcNode, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).createAutoNode(data, srcNode);
	}

	// Adds a new node into the pipeline specified by the pipelineId.
	addNode(node, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).addNode(node);
	}

	// Creates a node using the data parameter provided in the pipeline specified
	// by pipelineId and adds the command to the command stack (so the user can
	// undo/redo the command). This will also cause the beforeEditActionHandler
	// and editActionHandler callbacks to be called.
	// The data parameter must contain:
	// nodeTemplate -  a node template from the palette. The nodeTemplate
	//                 can be retrieved from the palette using with Canvas
	//                 Controller methods: getPaletteNode or getPaletteNodeById.
	// offsetX - the x coordinate of the new node
	// offsetY - the y coordinate of the new node
	//
	// If pipelineId is omitted the node will be created in the current
	// "top-level" pipeline.
	createNodeCommand(data, pipelineId) {
		const pId = pipelineId || this.getCurrentPipelineId();
		const nodeTemplate = this.convertNodeTemplate(data.nodeTemplate);
		this.createNodeFromTemplateAt(nodeTemplate, { x: data.offsetX, y: data.offsetY }, pId);
	}

	// Deletes the node specified.
	// nodeId - The ID of the node
	// pipelineId - The ID of the pipeline
	deleteNode(nodeId, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).deleteNode(nodeId);
	}

	// Sets the node properties
	// nodeId - The ID of the node
	// properties - An object containing properties to be overridden in the node
	// pipelineId - The ID of the pipeline
	setNodeProperties(nodeId, properties, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setNodeProperties(nodeId, properties);
	}

	// Sets the nodes properties
	// nodesProperties - An array of object containing properties to be overridden in the node
	// pipelineId - The ID of the pipeline
	setNodesProperties(nodesProperties, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setNodesProperties(nodesProperties);
	}

	// Sets the node parameters
	// nodeId - The ID of the node
	// parameters - An array of parameters
	// pipelineId - The ID of the pipeline
	setNodeParameters(nodeId, parameters, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setNodeParameters(nodeId, parameters);
	}

	// Sets the node UI parameters
	// nodeId - The ID of the node
	// parameters - An array of UI parameters
	// pipelineId - The ID of the pipeline
	setNodeUiParameters(nodeId, uiParameters, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setNodeUiParameters(nodeId, uiParameters);
	}

	// Sets the node messages
	// nodeId - The ID of the node
	// messages - An array of messages
	// pipelineId - The ID of the pipeline
	setNodeMessages(nodeId, messages, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setNodeMessages(nodeId, messages);
	}

	// Sets a single message on a node
	// nodeId - The ID of the node
	// message - A message
	// pipelineId - The ID of the pipeline
	setNodeMessage(nodeId, message, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setNodeMessage(nodeId, message);
	}

	// Sets the label for a node
	// nodeId - The ID of the node
	// ndeLabel - The label
	// pipelineId - The ID of the pipeline
	setNodeLabel(nodeId, newLabel, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setNodeLabel(nodeId, newLabel);
	}

	/**
	 * Sets the class name to newClassName of the nodes identified by nodeIds
	 * array in the pipeline specified by pipeline ID. The class name will be
	 * applied to the nodes' group (<g>) element in the DOM. To remove any
	 * previously added classes an empty string can be specified.
	 * @param nodeIds - An array of node IDs
	 * @param newClassName - New class string. Can be a space separated list
	 *                       of classes or an empty string to remove
	 *                       previously added classes.
	 * @param pipelineId - Optional. The ID of the pipeline of the nodes.
	 *                     Defaults to the currently displayed pipeline.
	*/
	setNodesClassName(nodeIds, newClassName, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setObjectsClassName(nodeIds, newClassName);
	}

	// Sets the decorations on a node. The decorations array passed in
	// will replace any decorations currently applied to the node.
	// nodeId - The ID of the node
	// newDecorations - An array of decoration objects.
	// pipelineId - The ID of the pipeline
	setNodeDecorations(nodeId, newDecorations, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setNodeDecorations(nodeId, newDecorations);
	}

	// Sets the decorations on a comment. The decorations array passed in
	// will replace any decorations currently applied to the comment.
	// commentId - The ID of the comment
	// newDecorations - An array of decoration objects.
	// pipelineId - The ID of the pipeline
	setCommentDecorations(commentId, newDecorations, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setCommentDecorations(commentId, newDecorations);
	}

	// Sets the input ports on a node. The inputs array of ports provided will
	// replace any input ports for a node.
	// nodeId - The ID of the node
	// inputs - An array of input port objects.
	// pipelineId - The ID of the pipeline
	setNodeInputPorts(nodeId, inputs, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setNodeInputPorts(nodeId, inputs);
	}

	// Sets the output ports on a node. The outputs array of ports provided will
	// replace any output ports for a node.
	// nodeId - The ID of the node
	// outputs - An array of output port objects.
	// pipelineId - The ID of the pipeline
	setNodeOutputPorts(nodeId, outputs, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setNodeOutputPorts(nodeId, outputs);
	}

	// Sets the decorations of multiple nodes at once. The decorations array
	// passed in will replace any decorations currently applied to the nodes.
	// pipelineNodeDecorations - Specifies the nodes and their decorations.
	// It is a javascript array like this:
	//   [
	//     { pipelineId: <pipelineId>, nodeId: <nodeId>, decorations: <decoration_spec>},
	//     { pipelineId: <pipelineId>, nodeId: <nodeId>, decorations: <decoration_spec>},
	//     { pipelineId: <pipelineId>, nodeId: <nodeId>, decorations: <decoration_spec>}
	//   ]
	setNodesMultiDecorations(pipelineNodeDecorations) {
		this.objectModel.setNodesMultiDecorations(pipelineNodeDecorations);
	}

	// Sets the decorations of multiple comments at once. The decorations array
	// passed in will replace any decorations currently applied to the comments.
	// pipelineCommentDecorations - Specifies the comments and their decorations.
	// It is a javascript array like this:
	//   [
	//     { pipelineId: <pipelineId>, decorations: [{ commentId: <commentId>, decorations: <decoration_spec>}]},
	//     { pipelineId: <pipelineId>, decorations: [{ commentId: <commentId>, decorations: <decoration_spec>}]}
	//   ]
	setCommentsMultiDecorations(pipelineCommentDecorations) {
		this.objectModel.setCommentsMultiDecorations(pipelineCommentDecorations);
	}

	// Sets the input port label on a node
	// nodeId - The ID of the node
	// portId - The ID of the input port
	// newLabel - The label
	// pipelineId - The ID of the pipeline
	setInputPortLabel(nodeId, portId, newLabel, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setInputPortLabel(nodeId, portId, newLabel);
	}

	// Sets the output port label on a node
	// nodeId - The ID of the node
	// portId - The ID of the output port
	// newLabel - The label
	// pipelineId - The ID of the pipeline
	setOutputPortLabel(nodeId, portId, newLabel, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setOutputPortLabel(nodeId, portId, newLabel);
	}

	// Gets a node
	// nodeId - The ID of the node
	// pipelineId - The ID of the pipeline
	getNode(nodeId, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getNode(nodeId);
	}

	// Gets the UI parameters for a node
	// nodeId - The ID of the node
	// pipelineId - The ID of the pipeline
	getNodeUiParameters(nodeId, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getNodeUiParameters(nodeId);
	}

	// Gets the supernodes for a pipeline.
	// pipelineId - The ID of the pipeline
	getSupernodes(pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getSupernodes();
	}

	// Returns supernode ID that has a subflow_ref to the given pipelineId.
	getSupernodeObjReferencing(pipelineId) {
		return this.objectModel.getSupernodeObjReferencing(pipelineId);
	}

	// Gets the messages for a node
	// nodeId - The ID of the node
	// pipelineId - The ID of the pipeline
	getNodeMessages(nodeId, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getNodeMessages(nodeId);
	}

	// Gets a message for a specific control for a node
	// nodeId - The ID of the node
	// controlName - The control name
	// pipelineId - The ID of the pipeline
	getNodeMessage(nodeId, controlName, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getNodeMessage(nodeId, controlName);
	}

	// Gets the array of input ports for the node or null if the node ID is
	// not recognized.
	// nodeId - The ID of the node
	// pipelineId - The ID of the pipeline
	getNodeInputPorts(nodeId, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getNodeInputPorts(nodeId);
	}

	// Gets the array of output ports for the node or null if the node ID is
	// not recognized.
	// nodeId - The ID of the node
	// pipelineId - The ID of the pipeline
	getNodeOutputPorts(nodeId, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getNodeOutputPorts(nodeId);
	}

	// Gets an array of decorations for a node
	// nodeId - The ID of the node
	// pipelineId - The ID of the pipeline
	getNodeDecorations(nodeId, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getNodeDecorations(nodeId);
	}

	// Gets an array of decorations for a comment
	// commentId - The ID of the comment
	// pipelineId - The ID of the pipeline
	getCommentDecorations(commentId, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getCommentDecorations(commentId);
	}

	// Gets the class name associated with the node specified by nodeId in the
	// pipeline specified by pipelineId.
	getNodeClassName(nodeId, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getNodeClassName(nodeId);
	}

	// Gets the style specification for a node
	// nodeId - The ID of the node
	// temporary - A boolean to indicate if the styles are serialized when
	//             getPipelineFlow() method is called or not.
	// pipelineId - The ID of the pipeline
	getNodeStyle(nodeId, temporary, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getNodeStyle(nodeId, temporary);
	}

	/**
	 * Returns an array of nodes that are for the branch(es) that the nodes,
	 * identified by the node IDs passed in, are within.
	 * @param nodeIds - An array of node Ids
	 * @param pipelineId - Optional. The ID of the pipeline of the nodes.
	 *                     Defaults to the currently displayed pipeline.
	 * @returns A object containing connected nodes and links
	 */
	getBranchNodes(nodeIds, pipelineId) {
		const pId = pipelineId ? pipelineId : this.getCurrentPipelineId();
		return this.objectModel.getConnectedObjects(pId, nodeIds, CONNECTED_BRANCH);
	}

	/**
	 * Returns an array of nodes that are upstream from the nodes
	 * identified by the node IDs passed in.
	 * @param nodeIds - An array of node Ids
	 * @param pipelineId - Optional. The ID of the pipeline of the nodes.
	 *                     Defaults to the currently displayed pipeline.
	 * @returns A object containing connected nodes and links
	 */
	getUpstreamNodes(nodeIds, pipelineId) {
		const pId = pipelineId ? pipelineId : this.getCurrentPipelineId();
		return this.objectModel.getConnectedObjects(pId, nodeIds, CONNECTED_UPSTREAM);
	}

	/**
	 * Returns an array of nodes that are downstream from the nodes
	 * identified by the node IDs passed in.
	 * @param nodeIds - An array of node Ids
	 * @param pipelineId - Optional. The ID of the pipeline of the nodes.
	 *                     Defaults to the currently displayed pipeline.
	 * @returns A object containing connected nodes and links
	 */
	getDownstreamNodes(nodeIds, pipelineId) {
		const pId = pipelineId ? pipelineId : this.getCurrentPipelineId();
		return this.objectModel.getConnectedObjects(pId, nodeIds, CONNECTED_DOWNSTREAM);
	}

	// Returns an appropriate source node for a new node that is being automatically added
	// to the flow. The returned node will have at least one output port available to
	// which a connection can be made. If autoLinkOnlyFromSelNodes is truthy the node
	// returned will be the selected node if only one node is currently selected. If
	// false, a node will be returned from the set of all nodes depending on which was
	// added last to the flow and is available for connection.
	// Parameters:
	//   autoLinkOnlyFromSelNodes - If true, only selected nodes are considered as source
	//   pipelineId - The ID of the pipeline (optional, defaults to primary pipeline)
	// Returns:
	//   The source node object for auto-linking, or null if no suitable source is found
	getAutoSourceNode(autoLinkOnlyFromSelNodes, pipelineId) {
		const nodes = this.getNodes(pipelineId);
		const allSelectedNodes = this.getSelectedNodes();
		const links = this.getLinks(pipelineId);

		// Filter selected nodes to only include those from the specified pipeline
		// (or current pipeline if pipelineId is not specified)
		const selectedNodes = allSelectedNodes.filter((node) => nodes.some((n) => n.id === node.id));

		return CanvasUtils.getAutoSourceNode(autoLinkOnlyFromSelNodes, nodes, selectedNodes, links);
	}

	// Adds a custom attribute to the nodes.
	// @Deprecated.
	addCustomAttrToNodes(nodeIds, attrName, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).addCustomAttrToNodes(nodeIds, attrName);
	}

	// Removes a custom attribute from the nodes.
	// @Deprecated.
	removeCustomAttrFromNodes(nodeIds, attrName, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).removeCustomAttrFromNodes(nodeIds, attrName);
	}

	// Returns a boolean to indicate whether the supernode is expanded in place.
	// nodeId - The ID of the node
	// pipelineId - The ID of the pipeline
	isSuperNodeExpandedInPlace(nodeId, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).isSuperNodeExpandedInPlace(nodeId);
	}

	// Sets the label, for the node identified, to edit mode, provided the node
	// label is editable. This allows the user to edit the label text.
	setNodeLabelEditingMode(nodeId, pipelineId) {
		if (this.canvasContents) {
			this.getSVGCanvasD3().setNodeLabelEditingMode(nodeId, pipelineId);
		}
	}

	// Sets the decoration label, for the decoration in the node identified, to edit
	// mode, provided the node label is editable. This allows the user to edit the
	// label text.
	setNodeDecorationLabelEditingMode(decId, nodeId, pipelineId) {
		if (this.canvasContents) {
			this.getSVGCanvasD3().setNodeDecorationLabelEditingMode(decId, nodeId, pipelineId);
		}
	}

	// Sets the decoration label, for the decoration in the comment identified, to edit
	// mode, provided the decoration label is editable. This allows the user to edit the
	// label text.
	setCommentDecorationLabelEditingMode(decId, commentId, pipelineId) {
		if (this.canvasContents) {
			this.getSVGCanvasD3().setCommentDecorationLabelEditingMode(decId, commentId, pipelineId);
		}
	}

	/**
	 * Sets the focus function for the node identified by the node ID passed in.
	 * The focus function will be function on a React object which is used to
	 * display the contents of the node. The focus function will be called when the
	 * user presses shortcuts to move the focus highlighting to the node's sub-objects.
	 * @param nodeId - The ID of the node.
	 * @param focusFunction -
	 * @param pipelineId - Optional. The ID of the pipeline of the node.
	 *                     Defaults to the currently displayed pipeline.
	 */
	setSubObjectFocusFunction(nodeId, focusFunction, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setSubObjectFocusFunction(nodeId, focusFunction);
	}

	// Sets the connection source for creating a link from an output port.
	// This is called when the user activates the keyboard shortcut (Ctrl/Cmd + Shift + L)
	// while focus is on an output port. Only one port can have connectFrom set to true at a time.
	setPortConnectFrom(nodeId, portId, pipelineId) {
		// First, clear any existing connectFrom status in the pipeline
		this.clearConnectFromStatus(pipelineId);
		// Now set the new connectFrom status
		this.objectModel.getAPIPipeline(pipelineId).setOutputPortConnectFromStatus(nodeId, portId, true);
	}

	// Finds the node and output port that has connectFrom set to true in the specified pipeline.
	// Returns an object with { node, portId } or null if not found.
	getConnectFromInfo(pipelineId) {
		const nodes = this.objectModel.getAPIPipeline(pipelineId).getNodes();
		for (const node of nodes) {
			if (node.outputs) {
				for (const port of node.outputs) {
					if (port.connectFrom) {
						return { node: node, portId: port.id };
					}
				}
			}
		}
		return null;
	}

	// Clears the connectFrom status from any port in the specified pipeline.
	clearConnectFromStatus(pipelineId) {
		const connectFromInfo = this.getConnectFromInfo(pipelineId);
		if (connectFromInfo) {
			this.objectModel.getAPIPipeline(pipelineId).setOutputPortConnectFromStatus(
				connectFromInfo.node.id,
				connectFromInfo.portId,
				false
			);
		}
	}

	// ---------------------------------------------------------------------------
	// Comments methods
	// ---------------------------------------------------------------------------

	// Returns the comments from the pipeline.
	// pipelineId - The ID of the pipeline
	getComments(pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getComments();
	}

	// Returns a comment from the pipeline.
	// comId - The ID of the comment
	// pipelineId - The ID of the pipeline
	getComment(comId, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getComment(comId);
	}

	// Returns a position object which indicates the position of where a new
	// comment should be placed in a situation where the mouse position cannot be
	// used (e.g. the toolbar button was clicked).
	// pipelineId - The ID of the pipeline
	getNewCommentPosition(pipelineId) {
		const apiPipeline = this.objectModel.getAPIPipeline(pipelineId);
		const defComPos = this.getSVGCanvasD3().getDefaultCommentOffset();
		const newComPos = apiPipeline.getAdjustedCommentPosition(defComPos);
		return { x: newComPos.x_pos, y: newComPos.y_pos };
	}

	// Creates a comment for the pipeline.
	// source - Input data
	// pipelineId - The ID of the pipeline
	createComment(source, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).createComment(source);
	}

	// Adds a comment to the pipeline.
	// data - the data describing the comment
	// pipelineId - The ID of the pipeline
	addComment(data, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).addComment(data);
	}

	// Edits a comment with the data.
	// properties - comment properties to overwrite the comment
	// pipelineId - The ID of the pipeline
	editComment(properties, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).editComment(properties);
	}

	// Sets the properties in the comment identified by the commentId. The
	// commentProperties is an object containing one or more properties that will
	// replace the corresponding properties in the comment. For example: if
	// commentProperties is { x_pos: 50, y_pos: 70 } the comment
	// will be set to that position.
	setCommentProperties(commentId, properties, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setCommentProperties(commentId, properties);
	}

	/**
	 * Sets the class name to newClassName of the comments identified by commentIds
	 * array in the pipeline specified by pipeline ID. The class name will be
	 * applied to the comments' group (<g>) element in the DOM. To remove any
	 * previously added classes an empty string can be specified.
	 * @param commentIds - An array of comment IDs.
	 * @param newClassName - New class string. Can be a space separated list
	 *                       of classes or an empty string to remove
	 *                       previously added classes.
	 * @param pipelineId - Optional. The ID of the pipeline of the comment.
	 *                     Defaults to the currently displayed pipeline.
	 */
	setCommentsClassName(commentIds, newClassName, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setObjectsClassName(commentIds, newClassName);
	}

	// Deletes a comment
	// commentId - The ID of the comment
	// pipelineId - The ID of the pipeline
	deleteComment(commentId, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).deleteComment(commentId);
	}

	// Adds custom attributes to a comment
	// @Deprecated
	addCustomAttrToComments(comIds, attrName, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).addCustomAttrToComments(comIds, attrName);
	}

	// Removes custom attributes from a comment
	// @Deprecated
	removeCustomAttrFromComments(comIds, attrName, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).removeCustomAttrFromComments(comIds, attrName);
	}

	// Gets the class name associated with the comment specified by commentId in the
	// pipeline specified by pipelineId.
	getCommentClassName(commentId, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getCommentClassName(commentId);
	}

	// Gets the style specification for a comment.
	// commentId - The ID of the node
	// temporary - A boolean to indicate if the styles are serialized when
	//             getPipelineFlow() method is called or not.
	// pipelineId - The ID of the pipeline
	getCommentStyle(commentId, temporary, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getCommentStyle(commentId, temporary);
	}

	// Toggles comments on the canvas between shown and hidden.
	toggleComments() {
		if (this.isHidingComments()) {
			this.showComments();
		} else {
			this.hideComments();
		}
	}

	// Hides all comments on the canvas.
	hideComments() {
		this.objectModel.hideComments();
	}

	// Shows all comments on the canvas - if they were previously hiding.
	showComments() {
		this.objectModel.showComments();
	}

	// Returns true if comments are currently hiding.
	isHidingComments() {
		return this.objectModel.isHidingComments();
	}

	// Sets text to be highlighted in the comments identified by the commentIds array passed in
	// or, if set to a falsy value, the highlight text will be applied to all comments. The
	// pipelineId is optional. If highlightText is a falsy value, the highlighting will
	// be removed from the comments.
	setCommentHighlightText(commentIds, highlightText, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setCommentHighlighText(commentIds, highlightText);
	}

	// Sets the comment identified, to edit mode so the user can
	// edit the comment.
	setCommentEditingMode(commentId, pipelineId) {
		if (this.canvasContents) {
			this.getSVGCanvasD3().setCommentEditingMode(commentId, pipelineId);
		}
	}

	// ---------------------------------------------------------------------------
	// Links methods
	// ---------------------------------------------------------------------------

	// Gets a link
	// linkId - The ID of the link
	// pipelineId - The ID of the pipeline
	getLink(linkId, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getLink(linkId);
	}

	// Returns an array of link objects for the pipelineId passed in.
	// pipelineId - The ID of the pipeline
	getLinks(pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getLinks();
	}

	// Sets the properties in the link identified by the linkId. The
	// linkProperties is an object containing one or more properties that will
	// replace the corresponding properties in the link. For exam`ple: if
	// linkProperties is { trgNodeId: "123", trgNodePortId: "789" } the target
	// node ID will be set to "123" and the target port ID set to "789".
	setLinkProperties(linkId, properties, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setLinkProperties(linkId, properties);
	}

	// Sets the link parameters
	// linkId - The ID of the link
	// parameters - An array of parameters
	// pipelineId - The ID of the pipeline
	setLinkParameters(linkId, parameters, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setLinkParameters(linkId, parameters);
	}

	// Sets the source properties in the data link identified by the linkId. The
	// srcNodeId and srcNodePortId will be set to the values provided. If
	// srcNodePortId is set to null the current srcNodePortId will be removed
	// from the link. Also, if the link has a srcPos property (because its
	// source end is detached) that will be removed.
	setNodeDataLinkSrcInfo(linkId, srcNodeId, srcNodePortId, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setNodeDataLinkSrcInfo(linkId, srcNodeId, srcNodePortId);
	}

	// Sets the target properties in the data link identified by the linkId. The
	// trgNodeId and trgNodePortId will be set to the values provided. If
	// trgNodePortId is set to null the current trgNodePortId will be removed
	// from the link. Also, if the link has a trgPos property (because its
	// target end is detached) that will be removed.
	setNodeDataLinkTrgInfo(linkId, trgNodeId, trgNodePortId, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setNodeDataLinkTrgInfo(linkId, trgNodeId, trgNodePortId);
	}

	// Gets a node to node data link
	// srcNodeId - The ID of the source node
	// srcNodePortId - The ID of the source node port
	// trgNodeId - The ID of the target node
	// trgNodePortId - The ID of the target node port
	// pipelineId - The ID of the pipeline
	getNodeDataLinkFromInfo(srcNodeId, srcNodePortId, trgNodeId, trgNodePortId, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getNodeDataLinkFromInfo(srcNodeId, srcNodePortId, trgNodeId, trgNodePortId);
	}

	// Gets a comment to node link
	// id1 - The ID of the comment
	// id2 - The ID of the node
	// pipelineId - The ID of the pipeline
	getCommentLinkFromInfo(commentId, nodeId, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getCommentLinkFromInfo(commentId, nodeId);
	}

	// Gets a node to node association link
	// nodeId1 - The ID of one of the nodes
	// nodeId2 - The ID of one of the nodes
	// pipelineId - The ID of the pipeline
	getNodeAssocLinkFromInfo(nodeId1, nodeId2, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getNodeAssocLinkFromInfo(nodeId1, nodeId2);
	}

	// Adds links to the current links array for a pipeline.
	// linkList - An array of links
	// pipelineId - The ID of the pipeline
	addLinks(linkList, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).addLinks(linkList);
	}

	// Sets the current links array for a pipeline to the list passed in.
	// linkList - An array of links to replace the current array.
	// pipelineId - The ID of the pipeline
	setLinks(linkList, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setLinks(linkList);
	}

	// Deletes a link
	// link - the link object to be deleted
	// pipelineId - The ID of the pipeline
	deleteLink(link, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).deleteLink(link);
	}

	// Creates node to node links
	// data - Data describing the links
	// pipelineId - The ID of the pipeline
	createNodeLinks(data, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).createNodeLinks(data);
	}

	// Creates comment links
	// data - Data describing the links
	// pipelineId - The ID of the pipeline
	createCommentLinks(data, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).createCommentLinks(data);
	}

	/**
	 * Sets the class name to newClassName of the links identified by linkIds
	 * array in the pipeline specified by pipeline ID. The class name will be
	 * applied to the links' group (<g>) element in the DOM. To remove any
	 * previously added classes an empty string can be specified.
	 * @param linkIds - An array of link IDs
	 * @param newClassName - New class string. Can be a space separated list
	 *                       of classes or an empty string to remove
	 *                       previously added classes.
	 * @param pipelineId - Optional. The ID of the pipeline of the link.
	 *                     Defaults to the currently displayed pipeline.
	 */
	setLinksClassName(linkIds, newClassName, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setLinksClassName(linkIds, newClassName);
	}

	// Sets the style of the links specified by pipelineLinkIds to be
	// the newStyle which will be either temporary or permanent.
	// pipelineLinkIds - This identifies the objects to be styles. It is a
	// javascript object like this:
	//   {
	//     <pipelineID_1>: [
	//       <linkID_1_1>,
	//       <linkID_1_2
	//     ],
	//     <pipelineID_2>: [
	//         <linkID_2_1>,
	//         <linkID_2_2
	//     ]
	//   }
	// newStyle - This is a style specification objects.
	// temporary - A boolean to indicate if the style is serialized when
	//             getPipelineFlow() method is called or not.
	setLinksStyle(pipelineLinkIds, newStyle, temporary) {
		this.objectModel.setLinksStyle(pipelineLinkIds, newStyle, temporary);
	}

	// Sets the styles of multiple links at once.
	// pipelineObjStyles - Specified the links and the styles each should be
	// set to. It is a javascript array like this:
	//   [
	//     { pipelineId: <pipelineId>, objId: <linkId>, style: <style_spec>},
	//     { pipelineId: <pipelineId>, objId: <linkId>, style: <style_spec>},
	//     { pipelineId: <pipelineId>, objId: <linkId>, style: <style_spec>}
	//   ]
	// temporary - A boolean to indicate if the styles are serialized when
	//             getPipelineFlow() method is called or not.
	setLinksMultiStyle(pipelineObjStyles, temporary) {
		this.objectModel.setLinksMultiStyle(pipelineObjStyles, temporary);
	}

	// Gets the class name associated with the link specified by linkId in the
	// pipeline specified by pipelineId.
	getLinkClassName(linkId, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getLinkClassName(linkId);
	}

	// Returns the style specification for a link.
	// linkIds - An array of links
	// temporary - A boolean to indicate if the styles are serialized when
	//             getPipelineFlow() method is called or not.
	// pipelineId - The ID of the pipeline
	getLinkStyle(linkId, temporary, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getLinkStyle(linkId, temporary);
	}

	// Sets the branch highlighting flag on all links identified in
	// the pipelineLinkIds parameter.
	setLinksBranchHighlight(pipelineLinkIds) {
		this.objectModel.setLinksBranchHighlight(pipelineLinkIds);
	}

	// Sets the decorations on a link. The decorations array passed in
	// will replace any decorations currently applied to the link.
	// linkId - The ID of the link
	// newDecorations - An array of decoration objects.
	// pipelineId - The ID of the pipeline
	setLinkDecorations(linkId, newDecorations, pipelineId) {
		this.objectModel.getAPIPipeline(pipelineId).setLinkDecorations(linkId, newDecorations);
	}

	// Sets the decorations of multiple links at once. The decorations array
	// passed in will replace any decorations currently applied to the links.
	// pipelineLinkDecorations - Specifies the links and their decorations.
	// It is a javascript array like this:
	//   [
	//     { pipelineId: <pipelineId>, linkId: <linkId>, decorations: <decoration_spec>},
	//     { pipelineId: <pipelineId>, linkId: <linkId>, decorations: <decoration_spec>},
	//     { pipelineId: <pipelineId>, linkId: <linkId>, decorations: <decoration_spec>}
	//   ]
	setLinksMultiDecorations(pipelineLinkDecorations) {
		this.objectModel.setLinksMultiDecorations(pipelineLinkDecorations);
	}

	// Gets an array of decorations for a link
	// linkId - The ID of the link
	// pipelineId - The ID of the pipeline
	getLinkDecorations(linkId, pipelineId) {
		return this.objectModel.getAPIPipeline(pipelineId).getLinkDecorations(linkId);
	}

	// Sets the decoration label, for the decoration in the link identified, to edit
	// mode provided the link label is editable. This allows the user to edit the
	// label text.
	setLinkDecorationLabelEditingMode(decId, linkId, pipelineId) {
		if (this.canvasContents) {
			this.getSVGCanvasD3().setLinkDecorationLabelEditingMode(decId, linkId, pipelineId);
		}
	}

	// ---------------------------------------------------------------------------
	// Command stack methods
	// ---------------------------------------------------------------------------

	// This method is deprecated. Applications should use the canvas-controller
	// methods to interact with the command stack.
	getCommandStack() {
		return this.commandStack;
	}

	// Adds the command object to the command stack which will cause the
	// do() method of the command to be called.
	do(command) {
		this.getCommandStack().do(command);
		this.objectModel.refreshToolbar();
	}

	// Calls the undo() method of the next available command on the command
	// stack that can be undone, if one is available. Uses the editActionHandler
	// method which will cause the app's editActionHandler to be called.
	undo() {
		if (this.canUndo()) {
			this.editActionHandler({ editType: ACTION_UNDO, editSource: "controller" });
		}
	}

	// Undoes a number of commands on the command stack as indicated by the
	// 'count' parameter. If 'count' is bigger than the number of undoable commands
	// on the stack, all undoable commands currently on the command stack
	// will be undone. Uses the editActionHandler method which will cause
	// the app's editActionHandler to be called.
	undoMulti(count) {
		for (let i = 0; i < count && this.canUndo(); i++) {
			this.editActionHandler({ editType: ACTION_UNDO, editSource: "controller" });
		}
	}


	// Calls the redo() method of the next available command on the command
	// stack that can be redone, if one is available. Uses the editActionHandler
	// method which will cause the app's editActionHandler to be called.
	redo() {
		if (this.canRedo()) {
			this.editActionHandler({ editType: ACTION_REDO, editSource: "controller" });
		}
	}

	// Redoes a number of commands on the command stack as indicated by the
	// 'count' parameter. If 'count' is bigger than the number of redoable commands
	// on the stack, all redoable commands currently on the command stack
	// will be redone. Uses the editActionHandler method which will cause
	// the app's editActionHandler to be called.
	redoMulti(count) {
		for (let i = 0; i < count && this.canRedo(); i++) {
			this.editActionHandler({ editType: ACTION_REDO, editSource: "controller" });
		}
	}

	// Returns true if there is a command on the command stack
	// available to be undone.
	canUndo() {
		return this.getCommandStack().canUndo();
	}

	// Returns true if there is a command on the command stack
	// available to be redone.
	canRedo() {
		return this.getCommandStack().canRedo();
	}

	// Returns an array of all undoable commands currently on the
	// command stack.
	getAllUndoCommands() {
		return this.getCommandStack().getAllUndoCommands();
	}

	// Returns an array of all redoable commands currently on the
	// command stack.
	getAllRedoCommands() {
		return this.getCommandStack().getAllRedoCommands();
	}

	// Returns a string which is the label that describes the next undoable
	// command.
	getUndoLabel() {
		if (this.canUndo()) {
			const cmnd = this.getCommandStack().getUndoCommand();
			if (cmnd && cmnd.getLabel) {
				return cmnd.getLabel();
			}
		}
		return "";
	}

	// Returns a string which is the label that describes the next redoable
	// command.
	getRedoLabel() {
		if (this.canRedo()) {
			const cmnd = this.getCommandStack().getRedoCommand();
			if (cmnd && cmnd.getLabel) {
				return cmnd.getLabel();
			}
		}
		return "";
	}

	// Clears the command stack of all currently stored commands.
	clearCommandStack() {
		this.getCommandStack().clearCommandStack();
		this.objectModel.refreshToolbar();
	}

	// ---------------------------------------------------------------------------
	// Breadcrumbs methods
	// ---------------------------------------------------------------------------

	// Returns the current array of breadcrumbs. There will one breadcrumb object
	// for each level of supernode that the user has navigated into. This array
	// can be used to display breadcrumbs to the user to show where they are
	// within the navigation hierarchy within Common Canvas.
	getBreadcrumbs() {
		return this.objectModel.getBreadcrumbs();
	}

	// Returns the last breadcrumb which represents the level with supernode
	// hierarchy that the user has currently navigated to.
	getCurrentBreadcrumb() {
		return this.objectModel.getCurrentBreadcrumb();
	}

	// Creates a breadcrumb from the supernode object and its parent pipeline ID.
	createBreadcrumb(supernodeDatum, parentPipelineId) {
		return this.objectModel.createBreadcrumb(supernodeDatum, parentPipelineId);
	}

	// ---------------------------------------------------------------------------
	// Highlight methods
	// ---------------------------------------------------------------------------

	// Sets the branch highlight flag on the nodes and links passed in
	// the highlightObjectIds parameter
	setBranchHighlight(highlightObjectIds) {
		this.unsetAllBranchHighlight();
		this.setObjectsBranchHighlight(highlightObjectIds.nodes);
		this.setLinksBranchHighlight(highlightObjectIds.links);

		this.branchHighlighted = true;
	}

	/**
	 * Highlights the branch(s) (both upstream and downstream) from the node
	 * IDs passed in and returns the highlighted object Ids.
	 * @param nodeIds - An array of node Ids
	 * @param pipelineId - Optional. The ID of the pipeline of the nodes.
	 *                     Defaults to the currently displayed pipeline.
	 * @returns A object containing connected nodes and links
	 */
	highlightBranch(nodeIds, pipelineId) {
		const highlightObjectIds = this.getBranchNodes(nodeIds, pipelineId);
		this.setBranchHighlight(highlightObjectIds);
		return highlightObjectIds;
	}

	/**
	 * Highlights the upstream nodes from the node IDs passed in
	 * and returns the highlighted object Ids.
	 * @param nodeIds - An array of node Ids
	 * @param pipelineId - Optional. The ID of the pipeline of the nodes.
	 *                     Defaults to the currently displayed pipeline.
	 * @returns A object containing connected nodes and links
	 */
	highlightUpstream(nodeIds, pipelineId) {
		const highlightObjectIds = this.getUpstreamNodes(nodeIds, pipelineId);
		this.setBranchHighlight(highlightObjectIds);
		return highlightObjectIds;
	}

	/**
	 * Highlights the downstream nodes from the node IDs passed in
	 * and returns highlighted object Ids.
	 * @param nodeIds - An array of node Ids
	 * @param pipelineId - Optional. The ID of the pipeline of the nodes.
	 *                     Defaults to the currently displayed pipeline.
	 * @returns A object containing connected nodes and links
	 */
	highlightDownstream(nodeIds, pipelineId) {
		const highlightObjectIds = this.getDownstreamNodes(nodeIds, pipelineId);
		this.setBranchHighlight(highlightObjectIds);
		return highlightObjectIds;
	}

	isBranchHighlighted() {
		return this.branchHighlighted;
	}

	// ---------------------------------------------------------------------------
	// Operational methods
	// ---------------------------------------------------------------------------

	// Logging methods

	// Returns a Boolean to indicate whether canvas logging is switched on or off.
	getLoggingState() {
		return Logger.getLoggingState();
	}

	// Sets canvas logging based on the Boolean passed in.
	setLoggingState(state) {
		Logger.setLoggingState(state);
	}

	log(msg) {
		const logger = new Logger("Host App");
		logger.log(msg);
	}

	// Manage after-update calls

	addAfterUpdateCallback(callback) {
		if (this.canvasContents) {
			this.canvasContents.addAfterUpdateCallback(callback);
		}
	}

	removeAfterUpdateCallback(callback) {
		if (this.canvasContents) {
			this.canvasContents.removeAfterUpdateCallback(callback);
		}
	}

	// Palette methods

	togglePalette() {
		this.getObjectModel().togglePalette();
	}

	openPalette() {
		this.getObjectModel().openPalette();
	}

	closePalette() {
		this.getObjectModel().closePalette();
	}

	isPaletteOpen() {
		return this.getObjectModel().isPaletteOpen();
	}

	// Left-flyout methods

	isLeftFlyoutOpen() {
		return this.objectModel.isLeftFlyoutOpen();
	}

	// Right-flyout methods

	isRightFlyoutOpen() {
		return this.objectModel.isRightFlyoutOpen();
	}

	setRightFlyoutWidth(wd) {
		this.objectModel.setRightFlyoutWidth(wd);
	}

	setRightFlyoutMinWidth(wd) {
		this.objectModel.setRightFlyoutMinWidth(wd);
	}

	// Top panel methods

	isTopPanelOpen() {
		return this.getObjectModel().isTopPanelOpen();
	}

	// Bottom panel methods

	isBottomPanelOpen() {
		return this.getObjectModel().isBottomPanelOpen();
	}

	setBottomPanelHeight(ht) {
		this.objectModel.setBottomPanelHeight(ht);
	}

	// Context menu methods

	openContextMenu(menuDef, source) {
		this.objectModel.openContextMenu(menuDef, source);
	}

	closeContextMenu() {
		this.objectModel.closeContextMenu();
		this.restoreFocus();
	}

	isContextMenuDisplayed() {
		return this.objectModel.isContextMenuDisplayed();
	}

	getContextMenuSource() {
		return this.objectModel.getContextMenuSource();
	}

	closeContextToolbar(cause = CAUSE_MOUSE) {
		if (cause === CAUSE_KEYBOARD) {
			this.objectModel.closeContextMenu();
			this.restoreFocus();

		} else if (!this.mouseInContextToolbar && !this.mouseInObject) {
			this.objectModel.closeContextMenu();
			this.restoreFocus();
		}
	}

	// Manages the flag that indicates whether the mouse cursor is over
	// the context toolbar or not. This flag is used for controlling the
	// display of the context toolbar.
	setMouseInContextToolbar(state) {
		this.mouseInContextToolbar = state;
	}

	// Manages the flag that indicates whether the mouse cursor is over
	// an object (node, comment or link) or not. This flag is used for
	// controlling the display of the context toolbar. 'id' is either the id
	// of the object the cursor is over, or null, if it is not over an object.
	setMouseInObject(id) {
		// Close the context toolbar immediately if the mouse cursor moves
		// from one object to another.
		if (id && id !== this.mouseInObject) {
			this.closeContextToolbar();
		}
		this.mouseInObject = id;
	}

	// Notification panel methods

	openNotificationPanel() {
		this.objectModel.openNotificationPanel();
	}

	closeNotificationPanel() {
		this.objectModel.closeNotificationPanel();
	}

	toggleNotificationPanel() {
		this.objectModel.toggleNotificationPanel();
	}

	// Canvas/pipeline navigation methods

	isDisplayingFullPageSubFlow() {
		const breadcrumbs = this.objectModel.getBreadcrumbs();
		return breadcrumbs.length > 1;
	}

	// Displays a pipeline (identified by the pipelineId passed in). This must be
	// one of the pipelines referenced by the current set of breadcrumbs. It
	// cannot be used to open a new pipeline outside the current set of breadcrumbs.
	displaySubPipeline(pipelineId) {
		const breadcrumbs = this.objectModel.getBreadcrumbs();
		const index = breadcrumbs.findIndex((b) => b.pipelineId === pipelineId);
		if (index > -1) {
			const supernode = this.getSupernodeFromBreadcrumb(breadcrumbs[index]);

			const data = {
				editType: ACTION_EXPAND_SUPERNODE_FULL_PAGE,
				editSource: "canvas",
				targetObject: supernode,
				breadcrumbIndex: index
			};
			this.editActionHandler(data);
		}
	}

	// Displays a pipeline for a supernode (identified by the supernodeId
	// parameter) in a parent pipeline (identified by the pipelineId parameter).
	// This parent pipeline should be the last of the current set of breadcrumbs.
	// That is, the pipeline currently shown "full page" in the canvas.
	displaySubPipelineForSupernode(supernodeId, pipelineId) {
		const sn = this.getNode(supernodeId, pipelineId);
		if (sn && sn.type === SUPER_NODE) {
			const currentBreadcrumb = this.objectModel.getCurrentBreadcrumb();
			const bc = this.objectModel.createBreadcrumb(sn, currentBreadcrumb.pipelineId);
			this.displaySubPipelineForBreadcrumbs([bc]);
		}
	}

	// Adds the breadcrumbs provided to the current set of breadcrumbs and then
	// displays "full page" the pipeline identified by the last of the additional
	// set of breadcrumbs. This is a convenience function for Common Canvas.
	displaySubPipelineForBreadcrumbs(addBreadcrumbs) {
		const lastBreadcrumb = addBreadcrumbs[addBreadcrumbs.length - 1];
		const supernode = this.getSupernodeFromBreadcrumb(lastBreadcrumb);

		const data = {
			editType: ACTION_EXPAND_SUPERNODE_FULL_PAGE,
			editSource: "canvas",
			targetObject: supernode,
			addBreadcrumbs: addBreadcrumbs
		};
		this.editActionHandler(data);
	}

	// Returns the supernode specified in the breadcrumb provided.
	getSupernodeFromBreadcrumb(breadcrumb) {
		if (breadcrumb.supernodeParentPipelineId) {
			const apiPipeline = this.objectModel.getAPIPipeline(breadcrumb.supernodeParentPipelineId);
			return apiPipeline.getNode(breadcrumb.supernodeId);
		}
		// breadcrumb.supernodeParentPipelineId might be missing when processing
		// the breadcrumb for the primary pipeline.
		return null;
	}

	displayPreviousPipeline() {
		const data = { editType: ACTION_DISPLAY_PREVIOUS_PIPELINE, pipelineInfo: this.objectModel.getPreviousBreadcrumb(), editSource: "canvas" };
		this.editActionHandler(data);
	}

	// Canvas and viewport dimensions methods

	getViewPortDimensions() {
		if (this.canvasContents) {
			return this.getSVGCanvasD3().getTransformedViewportDimensions();
		}
		return null;
	}

	getCanvasDimensionsWithPadding() {
		if (this.canvasContents) {
			return this.getSVGCanvasD3().getCanvasDimensionsWithPadding();
		}
		return null;
	}

	// ---------------------------------------------------------------------------
	// Zoom methods
	// ---------------------------------------------------------------------------

	zoomIn() {
		if (this.canvasContents) {
			this.getSVGCanvasD3().zoomIn();
		}
	}

	zoomOut() {
		if (this.canvasContents) {
			this.getSVGCanvasD3().zoomOut();
		}
	}

	zoomToFit(animateTime) {
		if (this.canvasContents) {
			this.getSVGCanvasD3().zoomToFit(animateTime);
		}
	}

	// Changes the zoom amounts for the canvas. This method does not alter the
	// pipelineFlow document. zoomObject is an object with three fields:
	// x: Is the horizontal translate amount which is a number indicating the
	//    pixel amount to move. Negative left and positive right
	// y: Is the vertical translate amount which is a number indicating the
	//    pixel amount to move. Negative up and positive down.
	// k: Is the scale amount which is a number greater than 0 where 1 is the
	//    default scale size.
	// animateTime is a number of milliseconds that the animation should take.
	// It defaults to 500ms. Set to 0 for no animation.
	zoomTo(zoomObject, animateTime) {
		if (this.canvasContents) {
			this.getSVGCanvasD3().zoomTo(zoomObject, animateTime);
		}
	}

	// Increments the translation of the canvas by the x and y increment
	// amounts. The optional animateTime parameter can be provided to animate the
	// movement of the canvas. It is a time for the animation in milliseconds.
	// If omitted the movement happens immediately.
	translateBy(x, y, animateTime) {
		if (this.canvasContents) {
			this.getSVGCanvasD3().translateBy(x, y, animateTime);
		}
	}

	// Returns the current zoom object for the currently displayed canvas or null
	// if the canvas is not yet rendered for the first time.
	getZoom() {
		if (this.canvasContents) {
			return this.getSVGCanvasD3().getZoom();
		}
		return null;
	}

	/**
	 * Returns a zoom object required to pan the objects (nodes and/or comments)
	 * identified by the objectIds array to 'reveal' the objects in the viewport.
	 * The zoom object returned can be provided to the CanvasController.zoomTo()
	 * method to perform the zoom/pan action.
	 * If the xPos and yPos variables are provided it will return a zoom object
	 * to pan the objects to a location specified by a percentage offset of the
	 * viewport width and height respectively.
	 * If the xPos and yPos parameters are undefined (omitted) and all the
	 * objects are fully within the canvas viewport, it will return null.
	 * This can be used to detect whether the objects are fully visible or not.
	 * Otherwise it will return a zoom object which can be used to pan the
	 * objects into the viewport so they appear at the nearest side of the
	 * viewport to where they are currently positioned.
	 * If the specified objects are so far apart that they cannot all fit into
	 * the current viewport, at the current scale amount, a zoom object for a
	 * zoom-to-fit operation will be returned regardless of the xPos and yPos
	 * settings.
	 *
	 * @param objectIds - An array of nodes and/or comment IDs.
	 * @param xPos - Optional. Can be set to percentage offset of the viewport width.
	 * @param yPos - Optional. Can be set to percentage offset of the viewport height.
	 * @returns a ZoomObject or null
	 */
	getZoomToReveal(objectIds, xPos, yPos) {
		if (this.canvasContents) {
			return this.getSVGCanvasD3().getZoomToReveal(objectIds, xPos, yPos);
		}
		return null;
	}

	// Clears any saved zoom values stored in local storage. This means
	// newly opened flows will appear with the default zoom. This method
	// is only applicable when the enableSaveZoom config parameter is
	// set to "LocalStorage".
	clearSavedZoomValues() {
		this.objectModel.clearSavedZoomValues();
	}

	// ---------------------------------------------------------------------------
	// Focus management methods
	// ---------------------------------------------------------------------------

	// Restores the focus highlighting to the last focused object before focus
	// was removed from the flow editor.
	restoreFocus() {
		this.logger.log("restoreFocus - " + CanvasUtils.getFocusName(this.focusObject));

		if (this.getSVGCanvasD3() && !this.getSVGCanvasD3().isEditingText()) {
			this.setFocusObject(this.focusObject); // This will force a refresh of the focus
		}
	}

	focusOnTextEntryElement(evt) {
		if (this.canvasContents) {
			this.getSVGCanvasD3().focusOnTextEntryElement(evt);
		}
	}

	// Sets focus on the flow editor canvas background.
	setFocusOnCanvas() {
		this.setFocusObject(CANVAS_FOCUS, null, true);
	}

	// Returns the currently focused object or the string "CanvasFocus".
	getFocusObject() {
		return this.focusObject;
	}

	/** Sets the focus highlighting to the parameter passed in which can be
	 * either a canvas object or the string "CanvasFocus".
	 * @param focusObj - The Canvas object or the string "CanvasFocus" where the focus should be set
	 * @param evt - The event object
	 */
	setFocusObject(focusObj, evt, force = false) {
		this.logger.log("setFocusObject focusObject = " + CanvasUtils.getFocusName(focusObj));

		this.focusObject = focusObj;

		const isActiveElementInCanvas = this.isTargetInsideCanvas(document.activeElement);

		if ((isActiveElementInCanvas || force) &&
				this.focusObject && this.canvasContents) {
			if (this.focusObject === CANVAS_FOCUS) {
				this.canvasContents.focusOnCanvas();

			} else {
				// The D3 rendering object may not exist for some sophisticated
				// refresh scenarios, so check its existence first.
				/* eslint no-lonely-if: "off" */
				if (this.getSVGCanvasD3()) {
					this.getSVGCanvasD3().moveFocusTo(focusObj, evt);
				}
			}
		}
	}

	// Returns true of the target passed in is either the canvas div or an
	// element inside the canvas div.
	isTargetInsideCanvas(target) {
		if (this.canvasContents) {
			return this.canvasContents.isTargetInsideCanvas(target);
		}
		return false;
	}


	// Returns true of the focus in currently on the flow editor canvas background.
	isFocusOnCanvas() {
		if (this.canvasContents) {
			return this.canvasContents.isFocusOnCanvas();
		}
		return false;
	}

	// Checks to see if the current focus object is selected. If it is not selected
	// this method auto-selects that object and ensures that the action function
	// passed in (actionFn) is run immediately after the selection has run. If the
	// current focus object is already selected and enableDragWithoutSelect is
	// false or the 'always' parameter is true it just runs the action function.
	// If augment is set to true the focus object will be added to the set of
	// selected objects instead of replacing the current selections.
	autoSelectFocusObj(actionFn, augment, always) {
		const focusObj = this.getFocusObject();
		if (focusObj && focusObj !== CANVAS_FOCUS &&
				(always || !this.getCanvasConfig().enableDragWithoutSelect)) {
			const pipelineId = this.getCurrentPipelineId();
			if (!this.isFocusOnCanvas() && !this.isSelected(focusObj.id, pipelineId)) {
				const fn = () => {
					actionFn();
					this.removeAfterUpdateCallback(fn);
				};
				this.addAfterUpdateCallback(fn);
				this.selectObjectWithClick(focusObj, SINGLE_CLICK, pipelineId, false, augment);
				return;
			}
		}

		actionFn();
	}

	/** Sets focus on the next sub-object in the object provided.
	 * @param parentObj - The Canvas object where the sub-object exists.
	 * @param evt - The event object.
	 */
	setFocusNextSubObject(parentObj, evt) {
		if (this.canvasContents) {
			this.getSVGCanvasD3().setFocusNextSubObject(parentObj, evt);
		}
	}

	/** Sets focus on the previous sub-object in the object provided.
	 * @param parentObj - The Canvas object where the sub-object exists.
	 * @param evt - The event object.
	 */
	setFocusPreviousSubObject(parentObj, evt) {
		if (this.canvasContents) {
			this.getSVGCanvasD3().setFocusPreviousSubObject(parentObj, evt);
		}
	}

	// ---------------------------------------------------------------------------
	// Utility/helper methods
	// ---------------------------------------------------------------------------

	getGhostNode(nodeTemplate) {
		if (this.canvasContents) {
			let node = this.convertNodeTemplate(nodeTemplate);
			node = this.objectModel.setNodeAttributes(node);
			return this.getSVGCanvasD3().getGhostNode(node);
		}
		return null;
	}

	nodeTemplateDragStart(nodeTemplate) {
		CanvasController.dragNodeTemplate = nodeTemplate;

		if (this.canvasContents) {
			this.getSVGCanvasD3().nodeTemplateDragStart(CanvasController.dragNodeTemplate);
		}
	}

	nodeTemplateDragEnd() {
		if (this.canvasContents && CanvasController.dragNodeTemplate) {
			this.getSVGCanvasD3().nodeTemplateDragEnd(CanvasController.dragNodeTemplate);
		}
		CanvasController.dragNodeTemplate = null;
	}

	getDragNodeTemplate() {
		return CanvasController.dragNodeTemplate;
	}

	// Cuts the currently selected objects to the internal clipboard.
	cutToClipboard() {
		this.editActionHandler({
			editType: ACTION_CUT,
			editSource: "api"
		});
	}

	// Copies the currently selected objects to the internal clipboard.
	copyToClipboard() {
		this.editActionHandler({
			editType: ACTION_COPY,
			editSource: "api"
		});
	}

	pasteFromClipboard(pipelineId) {
		this.editActionHandler({
			editType: ACTION_PASTE,
			editSource: "api",
			pipelineId: pipelineId
		});
	}

	isClipboardEmpty() {
		return this.objectModel.isClipboardEmpty();
	}

	canPaste() {
		return !this.isClipboardEmpty();
	}

	canCutCopy() {
		if (this.getSelectedObjectIds().length > 0) {
			if (this.areAllSelectedObjectsLinks() &&
					!this.areDetachableLinksInUse()) {
				return false;
			}
			return true;
		}
		return false;
	}

	canDelete() {
		return this.getSelectedObjectIds().length > 0;
	}

	canZoomIn() {
		if (this.isPrimaryPipelineEmpty()) {
			return false;

		} else if (this.getSVGCanvasD3()) {
			return !this.getSVGCanvasD3().isZoomedToMax();
		}
		return true;
	}

	canZoomOut() {
		if (this.isPrimaryPipelineEmpty()) {
			return false;

		} else if (this.getSVGCanvasD3()) {
			return !this.getSVGCanvasD3().isZoomedToMin();
		}
		return true;
	}

	canZoomToFit() {
		if (this.isPrimaryPipelineEmpty()) {
			return false;
		}
		return true;
	}

	// Returns the saved zoom either from what is in local storage or in the
	// pipeline flow (based on the enableSaveZoom config parameter) or null,
	// if there is no saved zoom.
	getSavedZoom(pipelineId) {
		return this.objectModel.getSavedZoom(pipelineId);
	}

	openTip(tipConfig) {
		if (!this.isTipOpen() && this.isTipEnabled(tipConfig.type)) {
			if (this.handlers.tipHandler) {
				const data = {};
				// Copy only required fields from tipConfig to data object - ignore other fields in tipConfig
				switch (tipConfig.type) {
				case TIP_TYPE_PALETTE_ITEM:
					data.nodeTemplate = tipConfig.nodeTemplate;
					break;
				case TIP_TYPE_PALETTE_CATEGORY:
					data.category = tipConfig.category;
					break;
				case TIP_TYPE_NODE:
					data.pipelineId = tipConfig.pipelineId;
					data.node = tipConfig.node;
					break;
				case TIP_TYPE_PORT:
					data.pipelineId = tipConfig.pipelineId;
					data.node = tipConfig.node;
					data.port = tipConfig.port;
					break;
				case TIP_TYPE_DEC:
					data.pipelineId = tipConfig.pipelineId;
					data.decoration = tipConfig.decoration;
					break;
				case TIP_TYPE_LINK:
					data.pipelineId = tipConfig.pipelineId;
					data.link = tipConfig.link;
					break;
				case TIP_TYPE_STATE_TAG:
					data.stateTagText = tipConfig.stateTagText;
					data.stateTagType = tipConfig.stateTagType;
					break;

				default:
				}

				tipConfig.customContent = this.handlers.tipHandler(tipConfig.type, data);
			}

			const that = this;
			if (this.pendingTooltip) {
				clearTimeout(this.pendingTooltip);
			}

			this.pendingTooltip = setTimeout(function() {
				that.objectModel.setTooltipDef(tipConfig);
			}, tipConfig.delay ? tipConfig.delay : 200);
		}
	}

	closeTip() {
		if (this.pendingTooltip) {
			clearTimeout(this.pendingTooltip);
		}
		if (this.isTipOpen()) {
			this.objectModel.setTooltipDef({});
		}
	}

	isTipOpen() {
		return this.objectModel.isTooltipOpen();
	}

	// Returns the ID of the current tooltip or null if no tip
	// is currently displayed.
	getTipId() {
		const t = this.objectModel.getTooltip();
		return t ? t.id : null;
	}

	isTipEnabled(tipType) {
		const canvasConfig = this.getCanvasConfig();
		switch (tipType) {
		case TIP_TYPE_PALETTE_CATEGORY:
			return canvasConfig.tipConfig.palette === true || get(canvasConfig, "tipConfig.palette.categories", false);
		case TIP_TYPE_PALETTE_ITEM:
			return canvasConfig.tipConfig.palette === true || get(canvasConfig, "tipConfig.palette.nodeTemplates", false);
		case TIP_TYPE_NODE:
			return canvasConfig.tipConfig.nodes;
		case TIP_TYPE_PORT:
			return canvasConfig.tipConfig.ports;
		case TIP_TYPE_DEC:
			return canvasConfig.tipConfig.decorations;
		case TIP_TYPE_LINK:
			return canvasConfig.tipConfig.links;
		case TIP_TYPE_STATE_TAG:
			return canvasConfig.tipConfig.stateTag;
		default:
			return false;
		}
	}

	openTextToolbar(xPos, yPos, formats, contentType, actionHandler, blurHandler) {
		this.objectModel.setTextToolbarDef({ isOpen: true, pos_x: xPos, pos_y: yPos, formats, contentType, actionHandler, blurHandler });
	}

	closeTextToolbar() {
		this.objectModel.setTextToolbarDef({ isOpen: false });
	}

	moveTextToolbar(xPos, yPos) {
		this.objectModel.setTextToolbarDef({ pos_x: xPos, pos_y: yPos });
	}

	updateTextToolbarFormats(formats) {
		this.objectModel.setTextToolbarDef({ formats: cloneDeep(formats) }); // Clone to force mapToState refresh.
	}

	// Processes the drop of an 'external' object, either from the desktop or
	// elsewhere on the browser page, onto the canvas.
	// dropData - The data describing the object being dropped
	// transPos - mouse position transformed for canvas coordinates
	// pipelineId - the ID of the pipeline onto which the object is being dropped
	createDroppedExternalObject(dropData, transPos, pipelineId) {
		if (dropData) {
			if (dropData.operation === "createFromObject") {
				this.createNodeFromObjectAt(dropData.sourceId, dropData.sourceObjectTypeId, dropData.label, transPos.x, transPos.y, pipelineId);

			} else {
				this.createNodeFromDataAt(transPos.x, transPos.y, dropData, pipelineId);
			}
		}
	}

	// Automatically adds a node (nodeTemplate) to the canvas by adding the command to the
	// command stack. The nodeTemplate must be in the internal format. If addLink is true
	// a link will be created between the new node and the node it is positioned next to.
	createAutoNodeCommand(nodeTemplate, addLink = true) {
		const selApiPipeline = this.objectModel.getSelectionAPIPipeline();
		const apiPipeline = selApiPipeline ? selApiPipeline : this.objectModel.getAPIPipeline();
		var data = {
			editType: ACTION_CREATE_AUTO_NODE,
			editSource: "canvas",
			addLink: addLink,
			nodeTemplate: nodeTemplate,
			pipelineId: apiPipeline.pipelineId
		};

		this.editActionHandler(data);
	}

	// Called when a node is dragged from the palette onto the canvas. The
	// nodeTemplate is in the internal format.
	createNodeFromTemplateAt(nodeTemplate, pos, pipelineId) {
		var data = {
			editType: ACTION_CREATE_NODE,
			editSource: "canvas",
			nodeTemplate: nodeTemplate,
			offsetX: pos.x,
			offsetY: pos.y,
			pipelineId: pipelineId
		};

		this.editActionHandler(data);
	}

	// Called when a node is dragged from the palette onto the canvas and dropped
	// onto an existing link between two data nodes. The nodeTemplate
	// is in the internal format.
	createNodeFromTemplateOnLinkAt(nodeTemplate, link, pos, pipelineId) {
		if (this.canNewNodeBeDroppedOnLink(nodeTemplate)) {
			var data = {
				editType: ACTION_CREATE_NODE_ON_LINK,
				editSource: "canvas",
				nodeTemplate: nodeTemplate,
				offsetX: pos.x,
				offsetY: pos.y,
				link: link,
				pipelineId: pipelineId
			};

			this.editActionHandler(data);
		}
	}

	// Called when a node is dragged from the palette onto the canvas and dropped
	// onto one or more semi-detached or fully-detached links. The nodeTemplate
	// is in the internal format.
	createNodeFromTemplateAttachLinks(nodeTemplate, detachedLinks, pos, pipelineId) {
		if (detachedLinks &&
				this.canNewNodeBeAttachedToLinks(nodeTemplate)) {
			var data = {
				editType: ACTION_CREATE_NODE_ATTACH_LINKS,
				editSource: "canvas",
				nodeTemplate: nodeTemplate,
				offsetX: pos.x,
				offsetY: pos.y,
				detachedLinks: detachedLinks,
				pipelineId: pipelineId
			};

			this.editActionHandler(data);
		}
	}

	// Called when a node is dragged from the 'output' window (in WML) onto the canvas
	createNodeFromObjectAt(sourceId, sourceObjectTypeId, label, x, y, pipelineId) {
		var data = {
			editType: ACTION_CREATE_NODE,
			editSource: "canvas",
			label: label, // label will be passed through to the external object model
			offsetX: x,
			offsetY: y,
			sourceObjectId: sourceId,
			sourceObjectTypeId: sourceObjectTypeId,
			pipelineId: pipelineId
		};

		this.editActionHandler(data);
	}

	// Called when a data object is dragged from outside Common Canvas.
	// The data object must contain the 'action' field that is passed to
	// the host app from editActionHandler. The editActionHandler method
	// does not intercept this action.
	createNodeFromDataAt(x, y, dropData, pipelineId) {
		if (dropData?.data) {
			const data = dropData.data;
			data.offsetX = x;
			data.offsetY = y;
			data.pipelineId = pipelineId;
			data.editSource = "canvas";

			this.editActionHandler(data);
		}
	}

	canNewNodeBeDroppedOnLink(nodeType) {
		if (nodeType.inputs && nodeType.inputs.length > 0 &&
				nodeType.outputs && nodeType.outputs.length > 0) {
			return true;
		}
		return false;
	}

	canNewNodeBeAttachedToLinks(nodeType) {
		if (nodeType.inputs && nodeType.inputs.length > 0 ||
				nodeType.outputs && nodeType.outputs.length > 0) {
			return true;
		}
		return false;
	}

	// Returns true if the context toolbar is switched on and the node over which
	// the mouse cursor is hovering is NOT in the list of selected objects.
	isContextToolbarForNonSelectedObj(source) {
		if (this.getCanvasConfig().enableContextToolbar) {
			if (source.targetObject) {
				return !source.selectedObjectIds.includes(source.targetObject.id);
			}
		}
		return false;
	}

	contextMenuHandler(source) {
		const menuDefinition = getContextMenuDefinition(source, this);

		// Open the context menu if we still have one!
		if (menuDefinition && menuDefinition.length > 0) {
			this.openContextMenu(menuDefinition, source);
		}
	}

	contextMenuActionHandler(action, evt, editParam) {
		const source = this.getContextMenuSource();

		this.logger.log("contextMenuActionHandler - action: " + action);
		this.logger.log(source);

		this.closeContextMenu();
		if (this.getCanvasConfig().enableContextToolbar &&
				this.isContextToolbarForNonSelectedObj(source)) {
			this.setSelections([source.targetObject.id]);
		}

		const data = Object.assign({}, source, { "editType": action, "editParam": editParam, "editSource": "contextmenu" });
		this.editActionHandler(data);
	}

	textActionHandler(action, editSource, source) {
		const data = Object.assign({}, source, { "editType": action, editSource });
		this.editActionHandler(data);
	}

	toolbarActionHandler(action) {
		this.logger.log("toolbarActionHandler - action: " + action);
		this.editActionHandler({
			editType: action,
			editSource: "toolbar",
			pipelineId: this.objectModel.getSelectedPipelineId()
		});
	}

	keyboardActionHandler(action, mousePos) {
		this.logger.log("keyboardActionHandler - action: " + action);

		this.editActionHandler({
			editType: action,
			editSource: "keyboard",
			pipelineId: this.objectModel.getSelectedPipelineId(),
			mousePos: mousePos
		});
	}

	clickActionHandler(source) {
		this.logger.log("clickActionHandler - " + source.clickType + " on " + source.objectType);
		if (this.handlers.clickActionHandler) {
			this.handlers.clickActionHandler(source);
		}
	}

	decorationActionHandler(node, id, pipelineId) {
		this.logger.log("decorationActionHandler - node: " + node.id + " id: " + id);
		if (this.handlers.decorationActionHandler) {
			this.handlers.decorationActionHandler(node, id, pipelineId);
		}
	}

	// Performs edit actions, based on the cmndData passed in, to the object
	// model which result in changes to the displayed canvas. Returns true if
	// the action completes successfully and false if it does not complete,
	// for example, if the host application cancels the action by returning
	// false from the beforeEditActionHandler.
	editActionHandler(cmndData) {
		this.logger.log("editActionHandler - " + cmndData.editType);
		this.logger.log(cmndData);
		let data = CanvasUtils.removeNullProperties(cmndData);
		data.selectedObjectIds = this.getSelectedObjectIds();
		data.selectedObjects = this.getSelectedObjects();
		data.pipelineId = data.pipelineId || this.getCurrentPipelineId();

		// Generate a dummy external URL when an external sub-flow is being
		// created.
		if (data.editType === ACTION_CREATE_SUPERNODE_EXTERNAL ||
				data.editType === ACTION_CONVERT_SUPERNODE_LOCAL_TO_EXTERNAL) {
			data.externalUrl = "";
			data.externalPipelineFlowId = "";

		// Pre-process for handling external pipeline flows.
		} else if (data.editType === ACTION_LOAD_PIPELINE_FLOW ||
				data.editType === ACTION_EXPAND_SUPERNODE_IN_PLACE ||
				data.editType === ACTION_EXPAND_SUPERNODE_FULL_PAGE ||
				data.editType === ACTION_DECONSTRUCT_SUPERNODE ||
				data.editType === ACTION_CONVERT_SUPERNODE_EXTERNAL_TO_LOCAL) {
			data = this.preProcessForExternalPipelines(data);

		} else if (data.editType === ACTION_PASTE) {
			const pasteObjects = this.objectModel.getObjectsToPaste();
			if (pasteObjects) {
				data.objects = pasteObjects;
			} else {
				return false;
			}
		}

		// Check with host application if it wants to proceed with the command
		// and also let the application modify the command input data if required.
		if (this.handlers.beforeEditActionHandler) {
			let cmnd = null;
			if (data.editType === ACTION_UNDO) {
				cmnd = this.getCommandStack().getUndoCommand();
			} else if (data.editType === ACTION_REDO) {
				cmnd = this.getCommandStack().getRedoCommand();
			}
			data = this.handlers.beforeEditActionHandler(data, cmnd);
			// If the host app returns null, it doesn't want the action to proceed.
			if (!data) {
				return false;
			}
			// If an external pipeline flow was requested, we need to make sure it
			// was provided by the host app. We can't proceed if it was not.
			if (!this.wasExtPipelineFlowLoadSuccessful(data)) {
				return false;
			}
		}

		// Now preprocessing is complete, execute the action itself.
		return this.editAction(data);
	}

	// Performs the edit action using the 'data' parameter, which contains the
	// appropriate action parameters, without executing any of the preprocessing
	// or the beforeEditActionHandler callback. This is useful for applications
	// that need to do asynchronous activity in their beforeEditActionHandler code.
	// Those applications should call this method to execute the command, after
	// their asynchronous activity has ended, instead of the editActionHandler
	// method otherwise the host app's beforeEdtActionHandler callback will be
	// called a second time.
	editAction(cmndData) {
		let data = cmndData;

		// Only execute the delete or cut if there are some selections.
		// This prevents an 'empty' command being added to the command stack when
		// 'delete' or 'cut' is pressed on the keyboard.
		if ((data.editType === ACTION_DELETE_SELECTED_OBJECTS ||
				data.editType === ACTION_CUT) &&
				data.selectedObjectIds.length === 0) {
			return false;
		}

		// These commands are supported for the external AND internal object models.
		switch (data.editType) {
		case ACTION_SELECT_ALL: {
			this.selectAll(data.pipelineId);
			break;
		}
		case ACTION_DESELECT_ALL: {
			this.deselectAll(data.pipelineId);
			break;
		}
		case ACTION_ZOOM_IN: {
			this.zoomIn();
			break;
		}
		case ACTION_ZOOM_OUT: {
			this.zoomOut();
			break;
		}
		case ACTION_ZOOM_FIT: {
			this.zoomToFit();
			break;
		}
		case ACTION_TOGGLE_COMMENTS: {
			this.toggleComments();
			break;
		}
		case ACTION_HIDE_COMMENTS: {
			this.hideComments();
			break;
		}
		case ACTION_SHOW_COMMENTS: {
			this.showComments();
			break;
		}
		case ACTION_SET_COMMENT_EDIT_MODE: {
			this.setCommentEditingMode(data.id, data.pipelineId);
			break;
		}
		case ACTION_SET_NODE_LABEL_EDIT: {
			this.setNodeLabelEditingMode(data.id, data.pipelineId);
			break;
		}
		case ACTION_SET_NODE_DECORATION_LABEL_EDIT: {
			this.setNodeDecorationLabelEditingMode(data.decId, data.id, data.pipelineId);
			break;
		}
		case ACTION_SET_COMMENT_DECORATION_LABEL_EDIT: {
			this.setCommentDecorationLabelEditingMode(data.decId, data.id, data.pipelineId);
			break;
		}
		case ACTION_SET_LINK_DECORATION_LABEL_EDIT: {
			this.setLinkDecorationLabelEditingMode(data.decId, data.id, data.pipelineId);
			break;
		}
		case ACTION_SET_ZOOM: {
			this.objectModel.setZoom(data.zoom, data.pipelineId);
			break;
		}
		case ACTION_TOGGLE_PALETTE: {
			this.togglePalette();
			break;
		}
		case ACTION_OPEN_PALETTE: {
			this.openPalette();
			break;
		}
		case ACTION_CLOSE_PALETTE: {
			this.closePalette();
			break;
		}
		case ACTION_TOGGLE_NOTIFICATION_PANEL: {
			this.toggleNotificationPanel();
			break;
		}
		case ACTION_OPEN_NOTIFICATION_PANEL: {
			this.openNotificationPanel();
			break;
		}
		case ACTION_CLOSE_NOTIFICATION_PANEL: {
			this.closeNotificationPanel();
			break;
		}
		case ACTION_LOAD_PIPELINE_FLOW: {
			this.objectModel.ensurePipelineIsLoaded(data);
			break;
		}
		case ACTION_CONNECT_FROM_PORT: {
			this.setPortConnectFrom(data.id, data.port.id, data.pipelineId);
			break;
		}
		case ACTION_CONNECT_TO_PORT: {
			const connectFromInfo = this.getConnectFromInfo(data.pipelineId);
			if (connectFromInfo) {
				const srcNode = connectFromInfo.node;
				const trgNode = this.getNode(data.id, data.pipelineId);

				if (srcNode && trgNode) {
					// Get the SVG canvas D3 object which has the renderer
					const svgCanvasD3 = this.getSVGCanvasD3();
					// Use dragNewLinkUtils to create the link
					// This handles all validation and link replacement logic
					svgCanvasD3?.renderer?.dragNewLinkUtils?.createNewNodeLink(
						srcNode,
						connectFromInfo.portId,
						trgNode,
						data.port.id
					);
				}
			}
			break;
		}
		default:
		}

		// These commands are added to the command stack
		let command = null;

		if (this.getCanvasConfig().enableInternalObjectModel) {
			switch (data.editType) {
			case ACTION_CREATE_NODE: {
				command = new CreateNodeAction(data, this);
				this.commandStack.do(command);
				data = command.getData();
				break;
			}
			case ACTION_CREATE_NODE_ON_LINK: {
				command = new CreateNodeOnLinkAction(data, this);
				this.commandStack.do(command);
				data = command.getData();
				break;
			}
			case ACTION_CREATE_NODE_ATTACH_LINKS: {
				command = new CreateNodeAttachLinksAction(data, this);
				this.commandStack.do(command);
				data = command.getData();
				break;
			}
			case ACTION_CREATE_AUTO_NODE: {
				command = new CreateAutoNodeAction(data, this);
				this.commandStack.do(command);
				this.panToReveal(data);
				data = command.getData();
				break;
			}
			case ACTION_CREATE_COMMENT: {
				data.pos = data.mousePos;
				command = new CreateCommentAction(data, this);
				this.commandStack.do(command);
				data = command.getData();
				break;
			}
			case ACTION_CREATE_WYSIWYG_COMMENT: {
				data.pos = data.mousePos;
				data.contentType = WYSIWYG;
				data.formats = [];
				command = new CreateCommentAction(data, this);
				data = command.getData();
				this.commandStack.do(command);
				break;
			}
			case ACTION_CREATE_AUTO_COMMENT: {
				data.pos = this.getNewCommentPosition(data.pipelineId);
				command = new CreateCommentAction(data, this);
				this.commandStack.do(command);
				data = command.getData();
				break;
			}
			case ACTION_CREATE_AUTO_WYSIWYG_COMMENT: {
				data.pos = this.getNewCommentPosition(data.pipelineId);
				data.contentType = WYSIWYG;
				data.formats = [];
				command = new CreateCommentAction(data, this);
				this.commandStack.do(command);
				data = command.getData();
				break;
			}
			case ACTION_INSERT_NODE_INTO_LINK: {
				command = new InsertNodeIntoLinkAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_ATTACH_NODE_TO_LINKS: {
				command = new AttachNodeToLinksAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_MOVE_OBJECTS: {
				command = new MoveObjectsAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_RESIZE_OBJECTS: {
				command = new SizeAndPositionObjectsAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_SET_OBJECTS_STYLE: {
				command = new SetObjectsStyleAction(data);
				this.commandStack.do(command);
				break;
			}
			case ACTION_SET_LINKS_STYLE: {
				command = new SetLinksStyleAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_UPDATE_LINK: {
				command = new UpdateLinkAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_SET_NODE_LABEL: {
				command = new SetNodeLabelAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_EDIT_COMMENT: {
				command = new EditCommentAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_EDIT_DECORATION_LABEL: {
				command = new EditDecorationLabelAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_LINK_NODES: {
				command = new CreateNodeLinkAction(data, this);
				this.commandStack.do(command);
				data = command.getData();
				break;
			}
			case ACTION_LINK_NODES_AND_REPLACE: {
				command = new CreateNodeLinkAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_LINK_COMMENT: {
				command = new CreateCommentLinkAction(data, this);
				this.commandStack.do(command);
				data = command.getData();
				break;
			}
			case ACTION_CREATE_DETACHED_LINK: {
				command = new CreateNodeLinkDetachedAction(data, this);
				this.commandStack.do(command);
				data = command.getData();
				break;
			}
			case ACTION_COLOR_SELECTED_OBJECTS: {
				command = new ColorSelectedObjectsAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_DELETE_SELECTED_OBJECTS: {
				command = new DeleteObjectsAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_EXPAND_SUPERNODE_FULL_PAGE: {
				command = new DisplaySubPipelineAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_DISPLAY_PREVIOUS_PIPELINE: {
				command = new DisplayPreviousPipelineAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_ARRANGE_HORIZONTALLY: {
				data.layoutDirection = HORIZONTAL;
				command = new ArrangeLayoutAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_ARRANGE_VERTICALLY: {
				data.layoutDirection = VERTICAL;
				command = new ArrangeLayoutAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_CREATE_SUPERNODE:
			case ACTION_CREATE_SUPERNODE_EXTERNAL: {
				command = new CreateSuperNodeAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_DECONSTRUCT_SUPERNODE: {
				command = new DeconstructSuperNodeAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_EXPAND_SUPERNODE_IN_PLACE: {
				command = new ExpandSuperNodeInPlaceAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_COLLAPSE_SUPERNODE_IN_PLACE: {
				command = new CollapseSuperNodeInPlaceAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_CONVERT_SUPERNODE_EXTERNAL_TO_LOCAL: {
				command = new ConvertSuperNodeExternalToLocal(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_CONVERT_SUPERNODE_LOCAL_TO_EXTERNAL: {
				command = new ConvertSuperNodeLocalToExternal(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_DELETE_LINK: {
				command = new DeleteLinkAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_DISCONNECT_NODE: {
				command = new DisconnectObjectsAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_SAVE_TO_PALETTE: {
				command = new SaveToPaletteAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_CUT: {
				this.objectModel.copyToClipboard(this.areDetachableLinksInUse());
				command = new DeleteObjectsAction(data, this);
				this.commandStack.do(command);
				break;
			}
			case ACTION_COPY: {
				this.objectModel.copyToClipboard(this.areDetachableLinksInUse());
				break;
			}
			case ACTION_PASTE: {
				command = new PasteAction(data, this);
				this.commandStack.do(command);
				data = command.getData();
				break;
			}
			case ACTION_UNDO: {
				command = this.getCommandStack().getUndoCommand();
				this.commandStack.undo();
				this.objectModel.refreshToolbar();
				break;
			}
			case ACTION_REDO: {
				command = this.getCommandStack().getRedoCommand();
				this.commandStack.redo();
				this.objectModel.refreshToolbar();
				break;
			}

			// Commands which are not added to the command stack.
			case ACTION_HIGHLIGHT_BRANCH:
				data.highlightedObjectIds = this.highlightBranch(this.objectModel.getSelectedNodesIds(), data.pipelineId);
				break;
			case ACTION_HIGHLIGHT_DOWNSTREAM:
				data.highlightedObjectIds = this.highlightDownstream(this.objectModel.getSelectedNodesIds(), data.pipelineId);
				break;
			case ACTION_HIGHLIGHT_UPSTREAM:
				data.highlightedObjectIds = this.highlightUpstream(this.objectModel.getSelectedNodesIds(), data.pipelineId);
				break;
			case ACTION_UNHIGHLIGHT:
				this.unsetAllBranchHighlight();
				this.branchHighlighted = false;
				break;
			default:
			}
		}

		if (this.handlers.editActionHandler) {
			this.handlers.editActionHandler(data, command);
		}

		// After executing the 'loadPipelineFlow' and 'expandSuperNodeInPlace'
		// actions we need to check to see if there are any more expanded
		// supernodes that refer to external pipelines. These need to be loaded
		// for the pipeline to display correctly. If there is more than one expanded
		// pipeline visible they will be loaded one by one when this check is
		// encountered.
		this.ensureVisibleExpandedPipelinesAreLoaded();

		// Set the keyboard focus appropriately for each command that has
		// a getFocusObject method. In other cases, the focus will remain
		// in its current location.
		if (this.getCanvasConfig().enableKeyboardNavigation) {
			if (data.editSource !== "toolbar" &&
				command?.getFocusObject) { // Only commands extended from Action will have a getFocusObject function.
				const focusObject = command.getFocusObject();

				this.logger.log("Focus object from " + data.editType + " command = " + CanvasUtils.getFocusName(focusObject));

				if (focusObject) {
					if (focusObject === CANVAS_FOCUS) {
						this.setFocusOnCanvas();

					} else if (this.canvasContents) {
						this.setFocusObject(focusObject);
					}
				}
			}

		// When keyboard navigation is NOT activated we restore focus (which will
		// put focus on the canvas background) except in these cases.
		} else if (data.editType !== ACTION_SET_COMMENT_EDIT_MODE &&
				data.editType !== ACTION_SET_NODE_LABEL_EDIT &&
				data.editType !== ACTION_SET_NODE_DECORATION_LABEL_EDIT &&
				data.editType !== ACTION_SET_COMMENT_DECORATION_LABEL_EDIT &&
				data.editType !== ACTION_SET_LINK_DECORATION_LABEL_EDIT &&
				data.editType !== ACTION_TOGGLE_PALETTE &&
				data.editType !== ACTION_OPEN_PALETTE &&
				data.editType !== ACTION_CLOSE_PALETTE &&
				data.editType !== ACTION_TOGGLE_NOTIFICATION_PANEL &&
				data.editType !== ACTION_OPEN_NOTIFICATION_PANEL &&
				data.editType !== ACTION_CLOSE_NOTIFICATION_PANEL &&
				data.editType !== ACTION_LOAD_PIPELINE_FLOW) {
			this.restoreFocus();
		}

		return true;
	}

	// Sets the appropriate values when handling an external pipeline flow
	// when performing sub-flow actions.
	preProcessForExternalPipelines(data) {
		data.externalPipelineFlowLoad = false;

		// targetObject might be missing if we are handing display of the
		// primary pipeline which will always be 'local' not 'external'.
		if (data.targetObject) {
			const externalPipelineFlowUrl = get(data, "targetObject.subflow_ref.url");

			// If there is a URL then we must be accessing an external pipeline flow.
			if (externalPipelineFlowUrl) {
				data.externalUrl = externalPipelineFlowUrl;

				// Try to retrieve the pipeline from our store. If it is not there then
				// we'll need to load it from the host application so switch load flag on.
				data.externalPipelineFlow = this.objectModel.getExternalPipelineFlow(externalPipelineFlowUrl);
				if (!data.externalPipelineFlow) {
					data.externalPipelineFlowLoad = true;
				}
			}
		}

		return data;
	}

	// Ensures that any external pipeline, associated with any visible expanded
	// supernodes in the pipeline flow being displayed, are loaded. This method
	// is called for one pipeline at a time until all needed pipeline flows are
	// loaded. This allows the host app to serve up one pipeline flow at a time.
	ensureVisibleExpandedPipelinesAreLoaded() {
		const expandedSupernodes = this.objectModel.getVisibleExpandedExternalSupernodes();
		if (expandedSupernodes && expandedSupernodes.length > 0) {
			this.editActionHandler({
				editType: ACTION_LOAD_PIPELINE_FLOW,
				targetObject: expandedSupernodes[0]
			});
		}
	}

	// Returns false if the host application did not provided an external pipeline
	// flow when requested by Common Canvas setting the externalPipelineFlowLoad
	// boolean to true. Returns true otherwise which will be the case when no
	// external pipeline was requested.
	wasExtPipelineFlowLoadSuccessful(data) {
		if (data.externalPipelineFlowLoad && !data.externalPipelineFlow) {
			const msg = "The host app did not provide a pipeline flow when requested for action " +
				data.editType + " in beforeEditActionHandler, for URL: " +
				data.externalUrl;
			this.logger.error(msg);
			return false;
		}
		return true;
	}

	// Pans the canvas to bring the newly added node into view if it is not
	// already visible. This needs to be done after the canvas has finished
	// updating so we add the function as a callback to be called after update.
	panToReveal(data) {
		// Declare a function that will reposition the canvas to show the
		// newly added node if it's outside the viewport.
		const moveCanvasToReveal = () => {
			const zoomObject = this.getZoomToReveal([data.newNode.id]);
			if (zoomObject) {
				this.zoomTo(zoomObject);
			}
			// Remove the callback after it has been called so it is not called for
			// other canvas operations.
			this.removeAfterUpdateCallback(moveCanvasToReveal);
		};

		this.addAfterUpdateCallback(moveCanvasToReveal);
	}
}

// A static variable for saving the current node template being dragged.
CanvasController.dragNodeTemplate = null;
