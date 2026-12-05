const calcDataBtn: HTMLButtonElement = getElementByType<HTMLButtonElement>("calcDataBtn");
const tbody: HTMLTableElement = getElementByType<HTMLTableElement>("dataTableBody");

enum StackType {
    StackDown = 'Stack Down',
    CartonPack = 'Carton Pack'
}

const getSelectedStackType = (name: string): StackType | undefined => {
    const value = getSelectedValue(name);
    return value as StackType
};

const getSelectedValue = (name: string): string | undefined => {
    const options: NodeListOf<HTMLInputElement> = 
    document.querySelectorAll(`input[name="${name}"]`);
    for (const option of options)
    {
        if (option.checked)
        {
            return option.value;
        }
    }
    return undefined;
}

window.addEventListener('load', () => {
    const radios: NodeListOf<HTMLInputElement> =
    document.querySelectorAll('input[name="stackType"]');
    ChangeStackTypeName();
    radios.forEach(radio => {
        radio.addEventListener('change', (event) => {
            ChangeStackTypeName();
        });
    });
});

function ChangeStackTypeName(): void {
    if (getSelectedStackType('stackType') === StackType.CartonPack)
    {
        getElementByType<HTMLTableElement>("stackQtyLabel").textContent = "Carton Quantity:";
        getElementByType<HTMLTableElement>("stacksInLayerLabel").textContent = "Cartons In Layer:";
    } else if (getSelectedStackType('stackType') === StackType.StackDown)
    {
        getElementByType<HTMLTableElement>("stackQtyLabel").textContent = "Lift Quantity:";
        getElementByType<HTMLTableElement>("stacksInLayerLabel").textContent = "Lifts In Layer:";
    }
}

interface CalculationData
{
    id: number,
    total: number;
        //Core Info
    stackType: string;
    fullSkids: number;
    leftoverLayers: number;
    leftoverLifts: number;
    leftoverBooks: number;

    liftQty: number;
    liftsInLayer: number;
    layerQty: number;
    layersOnSkid: number;
    fullSkidQty: number;
    qtyInFullSkids: number;
    partialSkidQty: number;
}


calcDataBtn.addEventListener('click', e => {
    e.preventDefault() 
    ClearCalcInputErrors();

    if (!AnyCalcInputEmpty())
    {
        let calculationData: CalculationData = CalculateData();
        
        if (ValidateCalcData(calculationData))
        {
            AddDataToTable(calculationData);
            window.scrollTo({
                top: document.body.scrollHeight,
                behavior: 'smooth' // optional: 'auto' for instant scroll
            });
        }
        else
            getElementByType<HTMLElement>("calcDisplaySection").style.display = "none";
        
    } else{
        getElementByType<HTMLElement>("calcDisplaySection").style.display = "none";
    }
});

let dispatchIdErrorUl = getElementByType<HTMLUListElement>("dispatchIdErrors");
let totalQtyErrorUl = getElementByType<HTMLUListElement>("totalQtyErrors");
let liftQtyErrorUl = getElementByType<HTMLUListElement>("liftQtyErrors");
let liftsInLayerErrorUl = getElementByType<HTMLUListElement>("liftsInLayerErrors");
let layersOnSkidErrorUl = getElementByType<HTMLUListElement>("layersOnSkidErrors");

let dispatchIdInput = getElementByType<HTMLInputElement>("dispatchId");
let totalQtyInput = getElementByType<HTMLInputElement>("totalQty");
let liftQtyInput = getElementByType<HTMLInputElement>("liftQty");
let liftsInLayerInput = getElementByType<HTMLInputElement>("liftsInLayer");
let layersOnSkidInput = getElementByType<HTMLInputElement>("layersOnSkid");

function ClearCalcInputErrors(): void 
{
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

function AnyCalcInputEmpty(): boolean 
{

    let errors: number = 0;
    let emptyErrorMessage: string = "Value must not be empty";

   
    if (!dispatchIdInput.value)
    {
        errors++;
        dispatchIdInput.classList.add("is-invalid");
        attachChildContent(dispatchIdErrorUl, "li", "textContent", emptyErrorMessage);
    } 

    if (!totalQtyInput.value)
    {
        errors++;
        totalQtyInput.classList.add("is-invalid");
        attachChildContent(totalQtyErrorUl, "li", "textContent", emptyErrorMessage);
    }

    if (!liftQtyInput.value)
    {
        errors++;
        liftQtyInput.classList.add("is-invalid");
        attachChildContent(liftQtyErrorUl, "li", "textContent", emptyErrorMessage);
    }

    if (!liftsInLayerInput.value)
    {
        errors++;
        liftsInLayerInput.classList.add("is-invalid");
        attachChildContent(liftsInLayerErrorUl, "li", "textContent", emptyErrorMessage);
    }

    if (!layersOnSkidInput.value)
    {
        errors++;
        layersOnSkidInput.classList.add("is-invalid");
        attachChildContent(layersOnSkidErrorUl, "li", "textContent", emptyErrorMessage);
    }

    if (errors > 0)
        return true; 

    return false;
}

function ValidateCalcData(data: CalculationData): boolean 
{
    let errors: number = 0;

    if (data.id > 999 || data.id < 0)
    {
        attachChildContent(dispatchIdErrorUl, "li", "textContent", "value must be within 0-999")
        dispatchIdInput.classList.add("is-invalid");
        errors++;
        
    }

    if (data.total < 100 || data.total > 1000000)
    {
        attachChildContent(totalQtyErrorUl, "li", "textContent", "value must be within 100-1,000,000");
        totalQtyInput.classList.add("is-invalid");
        errors++;
    }

    if (data.liftQty > 200 || data.liftQty < 1)
    {
        attachChildContent(liftQtyErrorUl, "li", "textContent", "value must be within 1-200");
        liftQtyInput.classList.add("is-invalid");
        errors++;
    }
        
    if (data.liftsInLayer < 6 || data.liftsInLayer > 64)
    {
        liftsInLayerInput.classList.add("is-invalid");
        attachChildContent(liftsInLayerErrorUl, "li", "textContent", "value must be within 6-64");
        errors++
    }
        
    if (data.layersOnSkid > 32 || data.layersOnSkid < 1)
    {
        layersOnSkidInput.classList.add("is-invalid");
        attachChildContent(layersOnSkidErrorUl, "li", "textContent", "value must within 1-32");
        errors++;
    }

    if (data.layerQty > data.total)
    {
        totalQtyInput.classList.add("is-invalid");
        attachChildContent(totalQtyErrorUl, "li", "textContent", "total can't be less than layer quantity")
        errors++;
    }
        
    if (data.liftQty > data.total)
    {
        liftQtyErrorUl.classList.add("is-valid");
        attachChildContent(liftQtyErrorUl, "li", "textContent", "value can't be greater than total");
        errors++;
    }
    
    if (errors > 0)
        return false;

    return true;
}


function getElementByType<T>(name : string) : T 
{
    return document.getElementById(name) as T;
}

function attachChildContent(parentElement: HTMLElement, childTag: string, assignmentType: "textContent" | "innerHTML", content: string) : HTMLElement
{
    let tag = document.createElement(childTag);


    if (assignmentType == "textContent")
        tag.textContent = content;
    else 
        tag.innerHTML = content;
    
    parentElement.appendChild(tag);

    return tag;
}

function AddDataToTable(data: CalculationData) {

    if (tbody.rows.length > 0)
        tbody.deleteRow(0);

    getElementByType<HTMLElement>("calcDisplaySection").style.display = "block";

    let tr = document.createElement("tr");
    tbody.appendChild(tr);

    let th = document.createElement("th");
    th.setAttribute("scope", "row");
    th.innerHTML = data.id.toString();
    tr.appendChild(th);

    let stackTypeNamePlural = (stackType: string, quantity: number): string | null => {
        if (stackType === "Carton Pack")
            return (quantity === 1) ? "Carton" : "Cartons";
        else if (stackType === "Stack Down")
            return (quantity === 1) ? "Lift" : "Lifts";

        return null;
    }

    
    let fullSkidsNamePlural: string = (data.fullSkids === 1) ? "Skid" : "Skids";
    let layersNamePlural: string = (data.leftoverLayers === 1) ? "Layer": "Layers";
    let liftsNamePlural: string = stackTypeNamePlural(data.stackType, data.leftoverLifts) as string;
    let booksNamePlural: string = (data.leftoverBooks === 1) ? "Book" : "Books"; 

    let coreInfo: string = `<div class='quickInfo'>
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
        getElementByType<HTMLElement>("fullSkidsli").style.display = "none";
    
    if (data.leftoverLayers === 0)
        getElementByType<HTMLElement>("leftoverLayersli").style.display = "none";

    if (data.leftoverLifts === 0)
        getElementByType<HTMLElement>("leftoverLiftsli").style.display = "none";

    if (data.leftoverBooks === 0)
        getElementByType<HTMLElement>("leftoverBooksli").style.display = "none";
    
}



function CalculateData() : CalculationData
{
    let dispatchId : number = Number(getElementByType<HTMLInputElement>("dispatchId").value);
    let stackDownRadioElement : HTMLInputElement = getElementByType<HTMLInputElement>("stackDownRadio");
    let cartonPackRadioElement : HTMLInputElement = getElementByType<HTMLInputElement>("cartonPackRadio");
    let stackType : string = (stackDownRadioElement.checked) ? stackDownRadioElement.value : cartonPackRadioElement.value;


    let totalQtyValue = getElementByType<HTMLInputElement>("totalQty").value;

    let totalQty : number = Number(totalQtyValue);
    let liftQty : number = Number(getElementByType<HTMLInputElement>("liftQty").value);
    let liftsInLayer : number = Number(getElementByType<HTMLInputElement>("liftsInLayer").value);
    let layersOnSkid : number = Number(getElementByType<HTMLInputElement>("layersOnSkid").value);

    let layerQty: number = liftQty * liftsInLayer;
    let fullSkidQty: number = layerQty * layersOnSkid;

    let fullSkids: number = Math.floor(totalQty / fullSkidQty);

    let qtyInFullSkids: number = fullSkids * fullSkidQty;
    let qtyInPartialSkid: number = totalQty - qtyInFullSkids;

    let leftoverLayers: number = Math.floor(qtyInPartialSkid / layerQty);
    let partialLayerQtyOnPartialSkid: number = qtyInPartialSkid - (leftoverLayers * layerQty);

    let leftoverLifts: number = Math.floor(partialLayerQtyOnPartialSkid / liftQty);

    let leftoverBooks: number = partialLayerQtyOnPartialSkid - (liftQty * leftoverLifts);
    
    let data: CalculationData = {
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



