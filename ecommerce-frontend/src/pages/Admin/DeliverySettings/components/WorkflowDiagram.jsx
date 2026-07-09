import React from 'react';
import { ShoppingCart, Package, Settings2, Truck, CheckCircle2, ArrowRight, ArrowDown } from 'lucide-react';

const WorkflowStep = ({ icon: Icon, title, description, isLast }) => (
  <div className="flex flex-col md:flex-row items-center">
    <div className="flex flex-col items-center text-center">
      <div className="w-14 h-14 bg-white border border-gray-200 rounded-2xl shadow-sm flex items-center justify-center relative z-10">
        <Icon className="w-6 h-6 text-gray-600" />
      </div>
      <h4 className="mt-3 text-sm font-medium text-gray-900">{title}</h4>
      <p className="text-xs text-gray-500 mt-1 max-w-[100px]">{description}</p>
    </div>
    
    {!isLast && (
      <>
        <div className="hidden md:flex h-px w-12 bg-gray-200 mx-2 mt-[-30px]"></div>
        <ArrowRight className="hidden md:block w-4 h-4 text-gray-300 mt-[-30px]" />
        <div className="hidden md:flex h-px w-12 bg-gray-200 mx-2 mt-[-30px]"></div>
        
        <div className="md:hidden w-px h-8 bg-gray-200 my-2"></div>
        <ArrowDown className="md:hidden w-4 h-4 text-gray-300" />
        <div className="md:hidden w-px h-8 bg-gray-200 my-2"></div>
      </>
    )}
  </div>
);

const WorkflowDiagram = () => {
  return (
    <div className="bg-gray-50 rounded-2xl p-8 border border-gray-100 mt-8 overflow-x-auto">
      <h3 className="text-sm font-medium text-gray-900 mb-6 flex items-center gap-2">
        <Settings2 className="w-4 h-4 text-gray-500" />
        Delivery Engine Workflow
      </h3>
      <div className="flex flex-col md:flex-row items-center justify-between min-w-max md:min-w-0">
        <WorkflowStep 
          icon={ShoppingCart} 
          title="Checkout" 
          description="Customer places order" 
        />
        <WorkflowStep 
          icon={Package} 
          title="Shipping Method" 
          description="Standard, Express, etc." 
        />
        <WorkflowStep 
          icon={Settings2} 
          title="Routing Rules" 
          description="Pin code & weight logic" 
        />
        <WorkflowStep 
          icon={Truck} 
          title="Provider" 
          description="Delhivery, Shiprocket" 
        />
        <WorkflowStep 
          icon={CheckCircle2} 
          title="Shipment" 
          description="AWB generated" 
          isLast 
        />
      </div>
    </div>
  );
};

export default WorkflowDiagram;
