const addJobDisplayBtn: HTMLButtonElement = getElementByType<HTMLButtonElement>("addJobDisplayBtn");
const quickCalcBtn: HTMLButtonElement = getElementByType<HTMLButtonElement>("quickCalcBtn");
const addJobSubmitBtn: HTMLButtonElement = getElementByType<HTMLButtonElement>("addJobSubmitBtn");
const addDispatchToJobBtn: HTMLButtonElement = getElementByType<HTMLButtonElement>("addDispatchToJobBtn");

const addJobSection: HTMLElement = getElementByType<HTMLElement>("addJobSection");
const addDispatchSection: HTMLElement = getElementByType<HTMLElement>("addDispatchSection");
const addDispatchHeader: HTMLElement = getElementByType<HTMLElement>("addDispatchHeader");
const jobNameHeader: HTMLElement = getElementByType<HTMLElement>("jobNameHeader");
const jobNumberHeader: HTMLElement = getElementByType<HTMLElement>("jobNumberHeader");
const jobsSelectSection: HTMLElement = getElementByType<HTMLElement>("jobsSelectSection");
const displayDispatchSection: HTMLElement = getElementByType<HTMLElement>("dispatchDisplaySection");

const tbody: HTMLTableElement = getElementByType<HTMLTableElement>("dispatchTableBody");

//localStorage.removeItem("jobs");
let jobsArray: Job[] | null = [];
let selectedJob: Job | null = null;

let fullUrl: string | URL = new URL(window.location.href);
let baseUrl: string | undefined = fullUrl.toString().split("?")[0];
let currentJobNameFromParams: string | null = fullUrl.searchParams.get("jobName");
let currentJobNumberFromParams: string | null = fullUrl.searchParams.get("jobNumber");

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
    id: string,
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


addJobDisplayBtn?.addEventListener('click', e => {
    e.preventDefault();
    addJobSection.style.display = "block";
    addDispatchSection.style.display = "none";
    StripURLParams();
});

quickCalcBtn?.addEventListener('click', e => {
    e.preventDefault();
    
    addDispatchSection.style.display = "block";
    addJobSection.style.display = "none";

    // if (baseUrl != null)
    //     window.location.href = baseUrl;
    
    
    if (addDispatchHeader != null && jobNameHeader !== null && jobNumberHeader !== null)
    {
        
        addDispatchHeader.innerHTML = "Quick Calc";
        jobNameHeader.textContent = "";
        jobNumberHeader.textContent = "";

        StripURLParams();
                
    }
        
});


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
        console.log(urlString);
        console.log(window.location.href);
    }

    
});


addDispatchToJobBtn.addEventListener('click', e => {
    e.preventDefault() 
    
    if (addDispatchHeader.textContent === "Quick Calc" && tbody.rows.length == 1)
    {
        tbody.deleteRow(0);
    }
        

    getElementByType<HTMLElement>("dispatchDisplaySection").style.display = "block";
    AddDispatchDataToTable();
});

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

        //     let removeButton: HTMLButtonElement = document.createElement("button");
        //    removeButton.textContent = "X";
        //    removeButton.style.backgroundColor = "red";
        //    removeButton.id = `${jobsArray[i]?.jobName}`;
        //    jobsListNode.appendChild(removeButton);

            jobsList?.appendChild(jobsListNode);
        }
    }
}

function getElementByType<T>(name : string) : T 
{
    return document.getElementById(name) as T;
}

function setHTMLToTrChild(tr: HTMLTableRowElement, childTag: string, textContent: string)
{
    let tag = document.createElement(childTag);
    tag.innerHTML = textContent;
    tr.appendChild(tag);
}

function AddDispatchDataToTable() {



    let data: CalculationData = CalculateDispatch();

    
    let tr = document.createElement("tr");
    tbody.appendChild(tr);

    let th = document.createElement("th");
    th.setAttribute("scope", "row");
    th.innerHTML = data.id;
    tr.appendChild(th);

    let coreInfo: string = `<strong> ${data.fullSkids} Skids<br>` +
                           `${data.leftoverLayers} Layers<br>` +
                           `${data.leftoverLifts} Lifts: <br>` +
                           `${data.leftoverBooks} Books</strong`;


    
    setHTMLToTrChild(tr, "td", coreInfo);
    setHTMLToTrChild(tr, "td", data.liftQty.toString());
    setHTMLToTrChild(tr, "td", data.liftsInLayer.toString());
    setHTMLToTrChild(tr, "td", data.layerQty.toString());
    setHTMLToTrChild(tr, "td", data.layersOnSkid.toString());
    setHTMLToTrChild(tr, "td", data.fullSkidQty.toString());
    setHTMLToTrChild(tr, "td", data.fullSkids.toString());
    setHTMLToTrChild(tr, "td", data.qtyInFullSkids.toString());
    setHTMLToTrChild(tr, "td", data.partialSkidQty.toString());
    setHTMLToTrChild(tr, "td", data.total.toString());
    
}

function CalculateDispatch() : CalculationData
{
    let dispatchId : string = getElementByType<HTMLInputElement>("dispatchId").value;
    let stackDownRadioElement : HTMLInputElement = getElementByType<HTMLInputElement>("stackDownRadio");
    let cartonPackRadioElement : HTMLInputElement = getElementByType<HTMLInputElement>("cartonPackRadio");
    let stackType : string = (stackDownRadioElement.checked) ? stackDownRadioElement.value : cartonPackRadioElement.value;
    let totalQty : number = Number(getElementByType<HTMLInputElement>("totalQty").value);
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

    console.log(`\nskids: ${fullSkids}\nlayers: ${leftoverLayers}\nlifts: ${leftoverLifts}\nbooks: ${leftoverBooks}`);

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




