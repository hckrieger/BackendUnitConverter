"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const calcDataBtn = getElementByType("calcDataBtn");
const tbody = getElementByType("dataTableBody");
var StackType;
(function (StackType) {
    StackType["StackDown"] = "Stack Down";
    StackType["CartonPack"] = "Carton Pack";
})(StackType || (StackType = {}));
const getSelectedStackType = (name) => {
    const value = getSelectedValue(name);
    return value;
};
const getSelectedValue = (name) => {
    const options = document.querySelectorAll(`input[name="${name}"]`);
    for (const option of options) {
        if (option.checked) {
            return option.value;
        }
    }
    return undefined;
};
window.addEventListener('load', () => {
    const radios = document.querySelectorAll('input[name="stackType"]');
    ChangeStackTypeName();
    radios.forEach(radio => {
        radio.addEventListener('change', (event) => {
            ChangeStackTypeName();
        });
    });
});
function ChangeStackTypeName() {
    if (getSelectedStackType('stackType') === StackType.CartonPack) {
        getElementByType("stackQtyLabel").textContent = "Carton Quantity:";
        getElementByType("stacksInLayerLabel").textContent = "Cartons In Layer:";
    }
    else if (getSelectedStackType('stackType') === StackType.StackDown) {
        getElementByType("stackQtyLabel").textContent = "Lift Quantity:";
        getElementByType("stacksInLayerLabel").textContent = "Lifts In Layer:";
    }
}
calcDataBtn.addEventListener('click', e => {
    e.preventDefault();
    ClearCalcInputErrors();
    if (!AnyCalcInputEmpty()) {
        let calculationData = CalculateData();
        if (ValidateCalcData(calculationData)) {
            AddDataToTable(calculationData);
            window.scrollTo({
                top: document.body.scrollHeight,
                behavior: 'smooth' // optional: 'auto' for instant scroll
            });
        }
        else
            getElementByType("calcDisplaySection").style.display = "none";
    }
    else {
        getElementByType("calcDisplaySection").style.display = "none";
    }
});
let dispatchIdErrorUl = getElementByType("dispatchIdErrors");
let totalQtyErrorUl = getElementByType("totalQtyErrors");
let liftQtyErrorUl = getElementByType("liftQtyErrors");
let liftsInLayerErrorUl = getElementByType("liftsInLayerErrors");
let layersOnSkidErrorUl = getElementByType("layersOnSkidErrors");
let dispatchIdInput = getElementByType("dispatchId");
let totalQtyInput = getElementByType("totalQty");
let liftQtyInput = getElementByType("liftQty");
let liftsInLayerInput = getElementByType("liftsInLayer");
let layersOnSkidInput = getElementByType("layersOnSkid");
function ClearCalcInputErrors() {
    dispatchIdErrorUl.innerHTML = "";
    totalQtyErrorUl.innerHTML = "";
    liftQtyErrorUl.innerHTML = "";
    liftsInLayerErrorUl.innerHTML = "";
    layersOnSkidErrorUl.innerHTML = "";
    dispatchIdInput.classList.remove("is-invalid");
    totalQtyInput.classList.remove("is-invalid");
    liftQtyInput.classList.remove("is-invalid");
    liftsInLayerInput.classList.remove("is-invalid");
    layersOnSkidInput.classList.remove("is-invalid");
}
function AnyCalcInputEmpty() {
    let errors = 0;
    let emptyErrorMessage = "Value must not be empty";
    if (!dispatchIdInput.value) {
        errors++;
        dispatchIdInput.classList.add("is-invalid");
        attachChildContent(dispatchIdErrorUl, "li", "textContent", emptyErrorMessage);
    }
    if (!totalQtyInput.value) {
        errors++;
        totalQtyInput.classList.add("is-invalid");
        attachChildContent(totalQtyErrorUl, "li", "textContent", emptyErrorMessage);
    }
    if (!liftQtyInput.value) {
        errors++;
        liftQtyInput.classList.add("is-invalid");
        attachChildContent(liftQtyErrorUl, "li", "textContent", emptyErrorMessage);
    }
    if (!liftsInLayerInput.value) {
        errors++;
        liftsInLayerInput.classList.add("is-invalid");
        attachChildContent(liftsInLayerErrorUl, "li", "textContent", emptyErrorMessage);
    }
    if (!layersOnSkidInput.value) {
        errors++;
        layersOnSkidInput.classList.add("is-invalid");
        attachChildContent(layersOnSkidErrorUl, "li", "textContent", emptyErrorMessage);
    }
    if (errors > 0)
        return true;
    return false;
}
function ValidateCalcData(data) {
    let errors = 0;
    if (data.id > 999 || data.id < 0) {
        attachChildContent(dispatchIdErrorUl, "li", "textContent", "value must be within 0-999");
        dispatchIdInput.classList.add("is-invalid");
        errors++;
    }
    if (data.total < 100 || data.total > 1000000) {
        attachChildContent(totalQtyErrorUl, "li", "textContent", "value must be within 100-1,000,000");
        totalQtyInput.classList.add("is-invalid");
        errors++;
    }
    if (data.liftQty > 200 || data.liftQty < 1) {
        attachChildContent(liftQtyErrorUl, "li", "textContent", "value must be within 1-200");
        liftQtyInput.classList.add("is-invalid");
        errors++;
    }
    if (data.liftsInLayer < 6 || data.liftsInLayer > 64) {
        liftsInLayerInput.classList.add("is-invalid");
        attachChildContent(liftsInLayerErrorUl, "li", "textContent", "value must be within 6-64");
        errors++;
    }
    if (data.layersOnSkid > 32 || data.layersOnSkid < 1) {
        layersOnSkidInput.classList.add("is-invalid");
        attachChildContent(layersOnSkidErrorUl, "li", "textContent", "value must within 1-32");
        errors++;
    }
    if (data.layerQty > data.total) {
        totalQtyInput.classList.add("is-invalid");
        attachChildContent(totalQtyErrorUl, "li", "textContent", "total can't be less than layer quantity");
        errors++;
    }
    if (data.liftQty > data.total) {
        liftQtyErrorUl.classList.add("is-valid");
        attachChildContent(liftQtyErrorUl, "li", "textContent", "value can't be greater than total");
        errors++;
    }
    if (errors > 0)
        return false;
    return true;
}
function getElementByType(name) {
    return document.getElementById(name);
}
function attachChildContent(parentElement, childTag, assignmentType, content) {
    let tag = document.createElement(childTag);
    if (assignmentType == "textContent")
        tag.textContent = content;
    else
        tag.innerHTML = content;
    parentElement.appendChild(tag);
    return tag;
}
function AddDataToTable(data) {
    if (tbody.rows.length > 0)
        tbody.deleteRow(0);
    getElementByType("calcDisplaySection").style.display = "block";
    let tr = document.createElement("tr");
    tbody.appendChild(tr);
    let th = document.createElement("th");
    th.setAttribute("scope", "row");
    th.innerHTML = data.id.toString();
    tr.appendChild(th);
    let stackTypeNamePlural = (stackType, quantity) => {
        if (stackType === "Carton Pack")
            return (quantity === 1) ? "Carton" : "Cartons";
        else if (stackType === "Stack Down")
            return (quantity === 1) ? "Lift" : "Lifts";
        return null;
    };
    let fullSkidsNamePlural = (data.fullSkids === 1) ? "Skid" : "Skids";
    let layersNamePlural = (data.leftoverLayers === 1) ? "Layer" : "Layers";
    let liftsNamePlural = stackTypeNamePlural(data.stackType, data.leftoverLifts);
    let booksNamePlural = (data.leftoverBooks === 1) ? "Book" : "Books";
    let coreInfo = `<div class='quickInfo'>
                                <div class="quickInfoElement" id="fullSkidsli">${data.fullSkids} ${fullSkidsNamePlural}</div>
                                <div class="quickInfoElement" id="leftoverLayersli">${data.leftoverLayers} ${layersNamePlural}</div>
                                <div class="quickInfoElement" id="leftoverLiftsli">${data.leftoverLifts} ${liftsNamePlural}</div>
                                <div class="quickInfoElement" id="leftoverBooksli">${data.leftoverBooks} ${booksNamePlural}</div>
                            </div>`;
    //attachChildContent(tr, "td", "textContent", data.id.toString());
    attachChildContent(tr, "td", "innerHTML", coreInfo);
    attachChildContent(tr, "td", "textContent", data.liftQty.toString());
    attachChildContent(tr, "td", "textContent", data.liftsInLayer.toString());
    attachChildContent(tr, "td", "textContent", data.layerQty.toString());
    attachChildContent(tr, "td", "textContent", data.layersOnSkid.toString());
    attachChildContent(tr, "td", "textContent", data.fullSkidQty.toString());
    attachChildContent(tr, "td", "textContent", data.fullSkids.toString());
    attachChildContent(tr, "td", "textContent", data.qtyInFullSkids.toString());
    attachChildContent(tr, "td", "textContent", data.partialSkidQty.toString());
    attachChildContent(tr, "td", "textContent", data.total.toString());
    if (data.fullSkids === 0)
        getElementByType("fullSkidsli").style.display = "none";
    if (data.leftoverLayers === 0)
        getElementByType("leftoverLayersli").style.display = "none";
    if (data.leftoverLifts === 0)
        getElementByType("leftoverLiftsli").style.display = "none";
    if (data.leftoverBooks === 0)
        getElementByType("leftoverBooksli").style.display = "none";
}
function CalculateData() {
    let dispatchId = Number(getElementByType("dispatchId").value);
    let stackDownRadioElement = getElementByType("stackDownRadio");
    let cartonPackRadioElement = getElementByType("cartonPackRadio");
    let stackType = (stackDownRadioElement.checked) ? stackDownRadioElement.value : cartonPackRadioElement.value;
    let totalQtyValue = getElementByType("totalQty").value;
    let totalQty = Number(totalQtyValue);
    let liftQty = Number(getElementByType("liftQty").value);
    let liftsInLayer = Number(getElementByType("liftsInLayer").value);
    let layersOnSkid = Number(getElementByType("layersOnSkid").value);
    let layerQty = liftQty * liftsInLayer;
    let fullSkidQty = layerQty * layersOnSkid;
    let fullSkids = Math.floor(totalQty / fullSkidQty);
    let qtyInFullSkids = fullSkids * fullSkidQty;
    let qtyInPartialSkid = totalQty - qtyInFullSkids;
    let leftoverLayers = Math.floor(qtyInPartialSkid / layerQty);
    let partialLayerQtyOnPartialSkid = qtyInPartialSkid - (leftoverLayers * layerQty);
    let leftoverLifts = Math.floor(partialLayerQtyOnPartialSkid / liftQty);
    let leftoverBooks = partialLayerQtyOnPartialSkid - (liftQty * leftoverLifts);
    let data = {
        id: dispatchId,
        total: totalQty,
        stackType: stackType,
        fullSkids: fullSkids,
        leftoverLayers: leftoverLayers,
        leftoverLifts: leftoverLifts,
        leftoverBooks: leftoverBooks,
        liftQty: liftQty,
        liftsInLayer: liftsInLayer,
        layerQty: layerQty,
        layersOnSkid: layersOnSkid,
        fullSkidQty: fullSkidQty,
        qtyInFullSkids: qtyInFullSkids,
        partialSkidQty: qtyInPartialSkid
    };
    return data;
}
//# sourceMappingURL=app.js.map