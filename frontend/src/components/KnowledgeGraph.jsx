import { useEffect, useState, useRef } from 'react';
import { getKnowledgeGraph } from '../api';
import ForceGraph2D from 'react-force-graph-2d';

const KnowledgeGraph = () => {
  const [data, setData] = useState({ nodes: [], links: [] });
  const containerRef = useRef(null);
  const [width, setWidth] = useState(800);

  useEffect(() => {
    getKnowledgeGraph().then(res => {
        // Transform data if needed, or backend format matches react-force-graph
        // react-force-graph expects { nodes: [{id: 'id'}], links: [{source: 'id', target: 'id'}] }
        setData(res.data);
    }).catch(err => console.error(err));
    
    // Simple resize handler
    const updateWidth = () => {
        if(containerRef.current) {
            setWidth(containerRef.current.offsetWidth);
        }
    };
    
    window.addEventListener('resize', updateWidth);
    updateWidth();
    setTimeout(updateWidth, 100); // Check again after render

    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-[80vh] flex flex-col">
      <h3 className="font-bold text-lg mb-4 text-gray-800">AI 学科知识图谱</h3>
      <p className="text-gray-500 mb-4 text-sm">探索知识点之间的关联，点击节点查看详情。</p>
      <div className="flex-1 border border-gray-200 rounded-lg overflow-hidden bg-gray-50 relative" ref={containerRef}>
         {data.nodes.length > 0 ? (
             <ForceGraph2D
                width={width}
                height={containerRef.current ? containerRef.current.offsetHeight : 500}
                graphData={data}
                nodeLabel="label"
                nodeColor={node => {
                    const colors = ['#6366f1', '#10b981', '#f59e0b', '#ef4444'];
                    return colors[node.group % colors.length];
                }}
                nodeRelSize={6}
                linkColor={() => '#cbd5e1'}
                linkWidth={2}
                linkDirectionalParticles={2}
                linkDirectionalParticleSpeed={() => 0.005}
             />
         ) : (
             <div className="flex items-center justify-center h-full text-gray-400">加载图谱中...</div>
         )}
      </div>
    </div>
  );
};

export default KnowledgeGraph;
