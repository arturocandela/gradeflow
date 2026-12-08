<?php
// Read-only experimental inspection used only in dedicated local fixtures.
// A clean result never certifies semantic correctness or all race conditions.
function gradeflow_experimental_formula_audit($course, array $expected): array {
 global $DB,$CFG;
 if($CFG->wwwroot!=='http://localhost:8282'||$CFG->dbhost!=='db'||$CFG->dbname!=='gradeflow')throw new RuntimeException('Fuera del laboratorio');
 if(!$expected)return [['code'=>'plan_unverified','item'=>'']];
 $issues=[];
 $add=function($code,$item='') use (&$issues){$issues[]=['code'=>$code,'item'=>$item];};
 // Moodle's fetch_course_category/get_grade_item can CREATE missing records.
 // Query directly and reject ambiguity to keep this inspection strictly read-only.
 $roots=$DB->get_records('grade_categories',['courseid'=>$course->id,'parent'=>null]);
 $root=count($roots)===1?reset($roots):null;
 if(!$root)$add('root_unverified');
 if(!$root||(int)$root->aggregation!==GRADE_AGGREGATE_WEIGHTED_MEAN||(int)$root->aggregateonlygraded!==1)$add('aggregation_unverified');
 if($root){$courseitems=$DB->get_records('grade_items',['courseid'=>$course->id,'itemtype'=>'course','iteminstance'=>$root->id]);if(count($courseitems)!==1)$add('course_total_unverified');else if(!empty(reset($courseitems)->needsupdate))$add('regrade_pending','course');}
 foreach($expected as $idnumber=>$spec){
  $matches=$DB->get_records('grade_items',['courseid'=>$course->id,'idnumber'=>$idnumber]);
  if(count($matches)!==1){$add('identity_ambiguous',$idnumber);continue;}
  $record=reset($matches);$item=new grade_item(['id'=>$record->id]);
  if((int)$item->id!==$spec['id'])$add('identity_changed',$idnumber);
  if(!empty($item->needsupdate))$add('regrade_pending',$idnumber);
  if(!empty($item->locked))$add('item_locked',$idnumber);
  if(array_key_exists('calculation',$spec)&&$item->calculation!==$spec['calculation'])$add('formula_changed',$idnumber);
  if(isset($spec['dependencies'])){$deps=array_map('intval',$item->depends_on(true));sort($deps);if($deps!==$spec['dependencies'])$add('dependencies_changed',$idnumber);}
  if(($spec['auxiliary']??false)&&((int)$item->gradetype!==GRADE_TYPE_VALUE||(float)$item->aggregationcoef!==0.0))$add('auxiliary_not_excluded',$idnumber);
  if(($spec['auxiliary']??false)||($spec['control']??false)){if(!$root||(int)$item->categoryid!==(int)$root->id)$add('parent_unverified',$idnumber);if((float)$item->aggregationcoef!==0.0)$add('coefficient_nonzero',$idnumber);}
  if(($spec['source']??false)&&((int)$item->gradetype!==GRADE_TYPE_VALUE||(float)$item->grademin!==0.0||(float)$item->grademax!==10.0||$item->itemtype!=='category'))$add('source_incompatible',$idnumber);
  if(($spec['control']??false)){
   $scale=$item->scaleid?$DB->get_record('scale',['id'=>$item->scaleid]):false;
   if((int)$item->gradetype!==GRADE_TYPE_SCALE||!$scale||$scale->courseid!==$course->id||$scale->scale!=='No hecho,Hecho')$add('control_scale_changed',$idnumber);
  }
  if(($spec['auxiliary']??false)&&$DB->record_exists_select('grade_grades','itemid = ? AND (locked <> 0 OR overridden <> 0 OR excluded <> 0)',[$item->id]))$add('auxiliary_grade_exception',$idnumber);
 }
 return $issues;
}
