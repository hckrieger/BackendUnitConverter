//buttons
const jobCalcBtn: HTMLButtonElement = getElementByType<HTMLButtonElement>("jobCalcBtn");
const addJobDisplayBtn: HTMLButtonElement = getElementByType<HTMLButtonElement>("addJobDisplayBtn");
const quickCalcBtn: HTMLButtonElement = getElementByType<HTMLButtonElement>("quickCalcBtn");
const addJobSubmitBtn: HTMLButtonElement = getElementByType<HTMLButtonElement>("addJobSubmitBtn");
const addDispatchToJobBtn: HTMLButtonElement = getElementByType<HTMLButtonElement>("addDispatchToJobBtn");

//sections
const addJobSection: HTMLElement = getElementByType<HTMLElement>("addJobSection");
const addDispatchSection: HTMLElement = getElementByType<HTMLElement>("addDispatchSection");
const jobsSelectSection: HTMLElement = getElementByType<HTMLElement>("jobsSelectSection");
const displayDispatchSection: HTMLElement = getElementByType<HTMLElement>("dispatchDisplaySection");

//headers
const addDispatchHeader: HTMLElement = getElementByType<HTMLElement>("addDispatchHeader");
const jobNameHeader: HTMLElement = getElementByType<HTMLElement>("jobNameHeader");
const jobNumberHeader: HTMLElement = getElementByType<HTMLElement>("jobNumberHeader");

const tbody: HTMLTableElement = getElementByType<HTMLTableElement>("dispatchTableBody");

localStorage.removeItem("jobs");
let jobsArray: Job[] | null = [];
let selectedJob: Job | null = null;
let currentStackType: StackType | undefined = undefined;

let fullUrl: string | URL = new URL(window.location.href);
let baseUrl: string | undefined = fullUrl.toString().split("?")[0];
let currentJobNameFromParams: string | null = fullUrl.searchParams.get("jobName");
let currentJobNumberFromParams: string | null = fullUrl.searchParams.get("jobNumber");
let calcTypeFromParams: string | null = fullUrl.searchParams.get("calcType");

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
        getElementByType<HTMLTableElement>("stackQtyLabel").textContent = "Carton Quantity";
        getElementByType<HTMLTableElement>("stacksInLayerLabel").textContent = "Cartons In Layer";
    } else if (getSelectedStackType('stackType') === StackType.StackDown)
    {
        getElementByType<HTMLTableElement>("stackQtyLabel").textContent = "Lift Quantity";
        getElementByType<HTMLTableElement>("stacksInLayerLabel").textContent = "Lifts In Layer";
    }
}

//Try to test if gitignore worked

if (currentJobNameFromParams !== null && currentJobNumberFromParams !== null)
{
    if (addDispatchSection !== null)
        addDispatchSection.style.display = "block";


    if (jobNameHeader != null && jobNumberHeader && addDispatchHeader != null)
    {
        jobNameHeader.textContent = "Job Name - " + currentJobNameFromParams?.replaceAll('-', ' ');
        jobNumberHeader.textContent = "Job Number - " + currentJobNumberFromParams;
        addDispatchHeader.textContent = "Add calculation for dispatch to:"
    }
} else {
    if (addDispatchSection !== null)
    {
        addDispatchSection.style.display = "none";
    }
        
}

interface Job
{
    jobName: string;
    jobNumber: string;
}


interface Dispatch
{
    jobNumber: string;
    id: number;
    stackType: "Stack Down" | "Carton Pack";
    total: number;
    liftQty: number;
    liftsInLayer: number,
    layersOnSkid: number,
    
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

if ((jobsArray.length === 0 || jobsArray === null) && getItem<Job[]>("jobs"))
{
    jobsArray = getItem<Job[]>("jobs");
    DisplayJobsList();
}



jobCalcBtn.addEventListener('click', e => {
    e.preventDefault();
    window.location.href = `${baseUrl}?calcType=jobCalc`
});

addJobDisplayBtn?.addEventListener('click', e => {
    e.preventDefault();
    addJobSection.style.display = "block";
    addDispatchSection.style.display = "none";
    StripURLParams();
});

quickCalcBtn?.addEventListener('click', e => {
    e.preventDefault();

    window.location.href = `${baseUrl}?calcType=quickCalc`;
});

if (calcTypeFromParams != null)
{
    if (calcTypeFromParams === "quickCalc")
    {
        //validate whether class exists upon removal later
        quickCalcBtn.classList.add("active");
        if (jobCalcBtn.classList.contains("active"))
            jobCalcBtn.classList.remove("active");

        addDispatchHeader.innerHTML = "Quick Calc";
        jobNameHeader.textContent = "";
        jobNumberHeader.textContent = "";


        addDispatchSection.style.display = "block";
        addJobSection.style.display = "none";
    } else if (calcTypeFromParams === "jobCalc")
    {
        if (quickCalcBtn.classList.contains("active"))
            quickCalcBtn.classList.remove("active");
        jobCalcBtn.classList.add("active");
    }
}


addJobSubmitBtn?.addEventListener('click', e => {
    e.preventDefault();
    
    let jobNameElement = document.getElementById("jobName") as HTMLFormElement;
    let jobNumberElement = document.getElementById("jobNumber") as HTMLFormElement;

    if (jobNameElement != null && jobNumberElement != null)
    {
        let submittedJob: Job = {jobName: jobNameElement.value, jobNumber: jobNumberElement.value};
        jobsArray?.push(submittedJob);
        setItem<Job[] | null>("jobs", jobsArray);
        DisplayJobsList();

        addJobSection.style.display = "none";

        let urlString = `${baseUrl}?jobNumber=${submittedJob.jobNumber}&jobName=${submittedJob.jobName.replaceAll(' ', '-')}`;
        window.location.href = urlString;
    }

    
});


addDispatchToJobBtn.addEventListener('click', e => {
    e.preventDefault() 
    
    if (addDispatchHeader.textContent === "Quick Calc" && tbody.rows.length === 1)
    {
        tbody.deleteRow(0);
    }
        

    

    ClearCalcInputErrors();

    if (!AnyCalcInputEmpty())
    {
        let calculationData: CalculationData = CalculateDispatch();
        
        if (ValidateCalcData(calculationData))
            AddDispatchDataToTable(calculationData);
        else
            getElementByType<HTMLElement>("dispatchDisplaySection").style.display = "none";
        
    }

    
});

let dispatchIdErrorUl = getElementByType<HTMLUListElement>("dispatchIdErrors");
let totalQtyErrorUl = getElementByType<HTMLUListElement>("totalQtyErrors");
let liftQtyErrorUl = getElementByType<HTMLUListElement>("liftQtyErrors");
let liftsInLayerErrorUl = getElementByType<HTMLUListElement>("liftsInLayerErrors");
let layersOnSkidErrorUl = getElementByType<HTMLUListElement>("layersOnSkidErrors");
//let calcInputErrorUls: HTMLUListElement[] = [dispatchIdErrorUl, totalQtyErrorUl, liftQtyErrorUl, liftsInLayerErrorUl, layersOnSkidErrorUl];

let dispatchIdInput = getElementByType<HTMLInputElement>("dispatchId");
let totalQtyInput = getElementByType<HTMLInputElement>("totalQty");
let liftQtyInput = getElementByType<HTMLInputElement>("liftQty");
let liftsInLayerInput = getElementByType<HTMLInputElement>("liftsInLayer");
let layersOnSkidInput = getElementByType<HTMLInputElement>("layersOnSkid");
//let calcInputs: HTMLInputElement[] = [dispatchIdInput, totalQtyInput, liftQtyInput, liftsInLayerInput, layersOnSkidInput];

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
        //remember to add stack type

    let errors: number = 0;

    if (data.id > 999 || data.id < 0)
    {
        attachChildContent(dispatchIdErrorUl, "li", "textContent", "value must be within 0-999")
        dispatchIdInput.classList.add("is-invalid");
        errors++;
        
    }

    if (data.total < 100 || data.total > 1000000)
    {
        attachChildContent(totalQtyErrorUl, "li", "textContent", "value must be within 100 and 1,000,000");
        totalQtyInput.classList.add("is-invalid");
        errors++;
    }

    if (data.liftQty > 200 || data.liftQty < 1)
    {
        attachChildContent(liftQtyErrorUl, "li", "textContent", "value must be within 1-72");
        liftQtyInput.classList.add("is-invalid");
        errors++;
    }
        
    if (data.liftsInLayer < 6 || data.liftsInLayer > 56)
    {
        liftsInLayerInput.classList.add("is-invalid");
        attachChildContent(liftsInLayerErrorUl, "li", "textContent", "value must be within 6-56");
        errors++
    }
        
    if (data.layersOnSkid > 32 || data.layersOnSkid < 1)
    {
        layersOnSkidInput.classList.add("is-invalid");
        attachChildContent(layersOnSkidErrorUl, "li", "textContent", "value must within 1-32");
        errors++;
    }
        
    if (data.liftQty > data.total)
    {
        liftQtyErrorUl.classList.add("is-valid");
        attachChildContent(liftQtyErrorUl, "li", "textContent", "value can't be greater than totalQty");
        errors++;
    }
    
    if (errors > 0)
        return false;

    return true;
}

function DisplayJobsList(): void {
    const jobsList: HTMLElement| null = document.getElementById("jobsList");

    if (jobsArray != null && jobsSelectSection != null)
    {
        if (jobsArray.length > 0)
        {
            jobsSelectSection.style.display = "block";

            while(jobsList?.firstChild)
                jobsList.removeChild(jobsList.firstChild);

        } else {
            jobsSelectSection.style.display = "none";
        }
        
        jobsArray.reverse();

        for (let i = 0; i < jobsArray.length; i++)
        {
            let jobsListNode: HTMLElement = document.createElement("li");
            //jobsListNode.classList.add("list-group-item");

            let linkUrl: string = baseUrl?.toString() + `?jobNumber=${jobsArray[i]?.jobNumber}` + `&jobName=${jobsArray[i]?.jobName.replaceAll(' ', '-')}`;

            jobsListNode.innerHTML = `<a href=${linkUrl}>${jobsArray[i]?.jobNumber}</a> - ${jobsArray[i]?.jobName}`;


            jobsList?.appendChild(jobsListNode);
        }
    }
}

function getElementByType<T>(name : string) : T 
{
    return document.getElementById(name) as T;
}

function attachChildContent(parentElement: HTMLElement, childTag: string, assignmentType: "textContent" | "innerHTML", content: string)
{
    let tag = document.createElement(childTag);

    if (assignmentType == "textContent")
        tag.textContent = content;
    else 
        tag.innerHTML = content;
    
    parentElement.appendChild(tag);
}

function AddDispatchDataToTable(data: CalculationData) {

    // if (data == null)
    //     return;

    getElementByType<HTMLElement>("dispatchDisplaySection").style.display = "block";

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



function CalculateDispatch() : CalculationData
{
    let dispatchId : number = Number(getElementByType<HTMLInputElement>("dispatchId").value);
    let stackDownRadioElement : HTMLInputElement = getElementByType<HTMLInputElement>("stackDownRadio");
    let cartonPackRadioElement : HTMLInputElement = getElementByType<HTMLInputElement>("cartonPackRadio");
    let stackType : string = (stackDownRadioElement.checked) ? stackDownRadioElement.value : cartonPackRadioElement.value;


    let totalQtyValue = getElementByType<HTMLInputElement>("totalQty").value;
    // if (!totalQtyValue)
    // {
    //     attachChildContent(totalQtyErrorUl, "li", "textContent", "Must have value");
    //     getElementByType<HTMLInputElement>("totalQty").classList.add("is-invalid");
    // }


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

    // if (HasInputErrors(dispatchId, totalQty, liftQty, liftsInLayer, layersOnSkid))
    // {
    //     return null;
    // }


    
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






function StripURLParams(): void {
    if (window.location.search) {  
        // Replace the current URL with the pathname (removes all parameters)  
        window.history.replaceState(  
        {}, // State object (can store data, optional)  
        document.title, // Page title (optional, ignored by most browsers)  
        window.location.pathname // New URL (path only, no parameters)  
        );  
    }  
}


function setItem<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
}

function getItem<T>(key: string): T | null {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) as T : null;
}






